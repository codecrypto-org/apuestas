// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SportsBetting
 * @dev Smart contract para gestión de apuestas deportivas con modelo de pool
 */
contract SportsBetting is ReentrancyGuard, Pausable, Ownable {
    // Enums
    enum EventStatus {
        Open,       // Evento creado, aceptando apuestas
        Locked,     // Evento iniciado, no más apuestas
        Resolved,   // Evento resuelto con ganador
        Cancelled   // Evento cancelado
    }

    // Structs
    struct Event {
        uint256 id;
        string name;
        string description;
        address creator;
        uint256 bettingDeadline;    // Timestamp límite para apostar
        EventStatus status;
        uint256 totalPool;          // Total ETH en el pool
        string[] options;           // Opciones de apuesta (ej: ["Team A", "Team B", "Draw"])
        string winningOption;       // Opción ganadora (después de resolver)
        mapping(string => uint256) optionTotals;  // Total apostado por cada opción
        uint256 createdAt;
    }

    struct Bet {
        uint256 id;
        address bettor;
        uint256 eventId;
        string option;
        uint256 amount;
        uint256 amountWithdrawn;    // Cantidad retirada (previene dobles retiros)
        uint256 timestamp;
    }

    // State variables
    uint256 public eventCounter;
    uint256 public betCounter;
    uint256 public protocolFeePercentage = 200; // 2% (base 10000)
    uint256 public constant MAX_FEE = 500; // 5% máximo
    uint256 public accumulatedFees;

    mapping(uint256 => Event) public events;
    mapping(uint256 => Bet) public bets;
    mapping(uint256 => uint256[]) public eventBets; // eventId => betIds
    mapping(address => uint256[]) public userBets;  // user => betIds

    // Events
    event EventCreated(
        uint256 indexed eventId,
        string name,
        address indexed creator,
        uint256 bettingDeadline,
        string[] options
    );

    event BetPlaced(
        uint256 indexed betId,
        uint256 indexed eventId,
        address indexed bettor,
        string option,
        uint256 amount
    );

    event EventResolved(
        uint256 indexed eventId,
        string winningOption,
        uint256 totalPool,
        uint256 protocolFee
    );

    event EventCancelled(
        uint256 indexed eventId,
        address indexed cancelledBy
    );

    event BetCancelled(
        uint256 indexed betId,
        address indexed bettor,
        uint256 refundAmount
    );

    event WinningsWithdrawn(
        uint256 indexed betId,
        address indexed bettor,
        uint256 amount
    );

    event ProtocolFeeUpdated(uint256 oldFee, uint256 newFee);

    event FeesWithdrawn(address indexed to, uint256 amount);

    // Modifiers
    modifier eventExists(uint256 _eventId) {
        require(_eventId < eventCounter, "Event does not exist");
        _;
    }

    modifier betExists(uint256 _betId) {
        require(_betId < betCounter, "Bet does not exist");
        _;
    }

    constructor() Ownable(msg.sender) {}

    /**
     * @dev Crear un nuevo evento deportivo
     */
    function createEvent(
        string memory _name,
        string memory _description,
        string[] memory _options,
        uint256 _bettingDeadline
    ) external whenNotPaused returns (uint256) {
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(_options.length >= 2, "At least 2 options required");
        require(_bettingDeadline > block.timestamp, "Deadline must be in future");

        uint256 eventId = eventCounter++;
        Event storage newEvent = events[eventId];
        
        newEvent.id = eventId;
        newEvent.name = _name;
        newEvent.description = _description;
        newEvent.creator = msg.sender;
        newEvent.bettingDeadline = _bettingDeadline;
        newEvent.status = EventStatus.Open;
        newEvent.totalPool = 0;
        newEvent.options = _options;
        newEvent.createdAt = block.timestamp;

        emit EventCreated(eventId, _name, msg.sender, _bettingDeadline, _options);

        return eventId;
    }

    /**
     * @dev Realizar una apuesta en un evento
     */
    function placeBet(
        uint256 _eventId,
        string memory _option
    ) external payable whenNotPaused nonReentrant eventExists(_eventId) {
        Event storage eventData = events[_eventId];
        
        require(eventData.status == EventStatus.Open, "Event not open for betting");
        require(block.timestamp < eventData.bettingDeadline, "Betting deadline passed");
        require(msg.value > 0, "Bet amount must be greater than 0");
        require(_isValidOption(_eventId, _option), "Invalid betting option");

        uint256 betId = betCounter++;
        Bet storage newBet = bets[betId];
        
        newBet.id = betId;
        newBet.bettor = msg.sender;
        newBet.eventId = _eventId;
        newBet.option = _option;
        newBet.amount = msg.value;
        newBet.amountWithdrawn = 0;
        newBet.timestamp = block.timestamp;

        // Actualizar totales
        eventData.totalPool += msg.value;
        eventData.optionTotals[_option] += msg.value;

        // Registrar apuesta
        eventBets[_eventId].push(betId);
        userBets[msg.sender].push(betId);

        emit BetPlaced(betId, _eventId, msg.sender, _option, msg.value);
    }

    /**
     * @dev Resolver un evento declarando la opción ganadora
     */
    function resolveEvent(
        uint256 _eventId,
        string memory _winningOption
    ) external whenNotPaused eventExists(_eventId) {
        Event storage eventData = events[_eventId];
        
        require(msg.sender == eventData.creator, "Only creator can resolve");
        require(eventData.status == EventStatus.Open || eventData.status == EventStatus.Locked, "Event already resolved or cancelled");
        require(_isValidOption(_eventId, _winningOption), "Invalid winning option");

        eventData.status = EventStatus.Resolved;
        eventData.winningOption = _winningOption;

        // Calcular fee del protocolo
        uint256 protocolFee = (eventData.totalPool * protocolFeePercentage) / 10000;
        accumulatedFees += protocolFee;

        emit EventResolved(_eventId, _winningOption, eventData.totalPool, protocolFee);
    }

    /**
     * @dev Retirar ganancias de una apuesta ganadora
     */
    function withdrawWinnings(
        uint256 _betId
    ) external nonReentrant whenNotPaused betExists(_betId) {
        Bet storage bet = bets[_betId];
        Event storage eventData = events[bet.eventId];

        require(msg.sender == bet.bettor, "Not bet owner");
        require(eventData.status == EventStatus.Resolved, "Event not resolved");
        require(bet.amountWithdrawn == 0, "Already withdrawn");
        require(
            keccak256(abi.encodePacked(bet.option)) == keccak256(abi.encodePacked(eventData.winningOption)),
            "Not a winning bet"
        );

        uint256 winningTotal = eventData.optionTotals[eventData.winningOption];
        require(winningTotal > 0, "No winning bets");

        // Calcular ganancias proporcionales
        uint256 poolAfterFee = eventData.totalPool - ((eventData.totalPool * protocolFeePercentage) / 10000);
        uint256 winnings = (bet.amount * poolAfterFee) / winningTotal;

        // Marcar como retirado
        bet.amountWithdrawn = winnings;

        // Transferir ganancias (checks-effects-interactions)
        (bool success, ) = payable(msg.sender).call{value: winnings}("");
        require(success, "Transfer failed");

        emit WinningsWithdrawn(_betId, msg.sender, winnings);
    }

    /**
     * @dev Cancelar una apuesta antes del inicio del evento
     */
    function cancelBet(
        uint256 _betId
    ) external nonReentrant whenNotPaused betExists(_betId) {
        Bet storage bet = bets[_betId];
        Event storage eventData = events[bet.eventId];

        require(msg.sender == bet.bettor, "Not bet owner");
        require(eventData.status == EventStatus.Open, "Cannot cancel bet");
        require(block.timestamp < eventData.bettingDeadline, "Betting deadline passed");
        require(bet.amountWithdrawn == 0, "Already withdrawn");

        uint256 refundAmount = bet.amount;

        // Actualizar totales
        eventData.totalPool -= refundAmount;
        eventData.optionTotals[bet.option] -= refundAmount;

        // Marcar como retirado
        bet.amountWithdrawn = refundAmount;

        // Transferir reembolso
        (bool success, ) = payable(msg.sender).call{value: refundAmount}("");
        require(success, "Transfer failed");

        emit BetCancelled(_betId, msg.sender, refundAmount);
    }

    /**
     * @dev Cancelar un evento completo (solo el creador, antes del deadline)
     */
    function cancelEvent(
        uint256 _eventId
    ) external whenNotPaused eventExists(_eventId) {
        Event storage eventData = events[_eventId];

        require(msg.sender == eventData.creator, "Only creator can cancel");
        require(eventData.status == EventStatus.Open, "Cannot cancel event");
        require(block.timestamp < eventData.bettingDeadline, "Cannot cancel after deadline");

        eventData.status = EventStatus.Cancelled;

        emit EventCancelled(_eventId, msg.sender);
    }

    /**
     * @dev Retirar fondos de un evento cancelado
     */
    function withdrawFromCancelledEvent(
        uint256 _betId
    ) external nonReentrant whenNotPaused betExists(_betId) {
        Bet storage bet = bets[_betId];
        Event storage eventData = events[bet.eventId];

        require(msg.sender == bet.bettor, "Not bet owner");
        require(eventData.status == EventStatus.Cancelled, "Event not cancelled");
        require(bet.amountWithdrawn == 0, "Already withdrawn");

        uint256 refundAmount = bet.amount;
        bet.amountWithdrawn = refundAmount;

        (bool success, ) = payable(msg.sender).call{value: refundAmount}("");
        require(success, "Transfer failed");

        emit BetCancelled(_betId, msg.sender, refundAmount);
    }

    // Admin functions

    /**
     * @dev Actualizar el porcentaje de fee del protocolo
     */
    function setProtocolFee(uint256 _newFeePercentage) external onlyOwner {
        require(_newFeePercentage <= MAX_FEE, "Fee exceeds maximum");
        uint256 oldFee = protocolFeePercentage;
        protocolFeePercentage = _newFeePercentage;
        emit ProtocolFeeUpdated(oldFee, _newFeePercentage);
    }

    /**
     * @dev Retirar fees acumulados del protocolo
     */
    function withdrawFees(address payable _to) external onlyOwner nonReentrant {
        require(_to != address(0), "Invalid address");
        uint256 amount = accumulatedFees;
        require(amount > 0, "No fees to withdraw");

        accumulatedFees = 0;

        (bool success, ) = _to.call{value: amount}("");
        require(success, "Transfer failed");

        emit FeesWithdrawn(_to, amount);
    }

    /**
     * @dev Pausar el contrato
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Reanudar el contrato
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Bloquear un evento (no más apuestas, pero antes de resolver)
     */
    function lockEvent(uint256 _eventId) external eventExists(_eventId) {
        Event storage eventData = events[_eventId];
        require(msg.sender == eventData.creator, "Only creator can lock");
        require(eventData.status == EventStatus.Open, "Event not open");
        
        eventData.status = EventStatus.Locked;
    }

    // View functions

    /**
     * @dev Obtener información de un evento
     */
    function getEvent(uint256 _eventId) external view eventExists(_eventId) returns (
        uint256 id,
        string memory name,
        string memory description,
        address creator,
        uint256 bettingDeadline,
        EventStatus status,
        uint256 totalPool,
        string[] memory options,
        string memory winningOption,
        uint256 createdAt
    ) {
        Event storage eventData = events[_eventId];
        return (
            eventData.id,
            eventData.name,
            eventData.description,
            eventData.creator,
            eventData.bettingDeadline,
            eventData.status,
            eventData.totalPool,
            eventData.options,
            eventData.winningOption,
            eventData.createdAt
        );
    }

    /**
     * @dev Obtener total apostado en una opción específica
     */
    function getOptionTotal(uint256 _eventId, string memory _option) 
        external 
        view 
        eventExists(_eventId) 
        returns (uint256) 
    {
        return events[_eventId].optionTotals[_option];
    }

    /**
     * @dev Obtener todas las apuestas de un evento
     */
    function getEventBets(uint256 _eventId) external view eventExists(_eventId) returns (uint256[] memory) {
        return eventBets[_eventId];
    }

    /**
     * @dev Obtener todas las apuestas de un usuario
     */
    function getUserBets(address _user) external view returns (uint256[] memory) {
        return userBets[_user];
    }

    /**
     * @dev Calcular ganancias potenciales de una apuesta
     */
    function calculatePotentialWinnings(uint256 _betId) 
        external 
        view 
        betExists(_betId) 
        returns (uint256) 
    {
        Bet storage bet = bets[_betId];
        Event storage eventData = events[bet.eventId];

        if (eventData.status != EventStatus.Resolved) {
            return 0;
        }

        if (keccak256(abi.encodePacked(bet.option)) != keccak256(abi.encodePacked(eventData.winningOption))) {
            return 0;
        }

        uint256 winningTotal = eventData.optionTotals[eventData.winningOption];
        if (winningTotal == 0) {
            return 0;
        }

        uint256 poolAfterFee = eventData.totalPool - ((eventData.totalPool * protocolFeePercentage) / 10000);
        return (bet.amount * poolAfterFee) / winningTotal;
    }

    /**
     * @dev Verificar si una opción es válida para un evento
     */
    function _isValidOption(uint256 _eventId, string memory _option) private view returns (bool) {
        string[] memory options = events[_eventId].options;
        for (uint256 i = 0; i < options.length; i++) {
            if (keccak256(abi.encodePacked(options[i])) == keccak256(abi.encodePacked(_option))) {
                return true;
            }
        }
        return false;
    }

    // Fallback
    receive() external payable {
        revert("Direct transfers not allowed");
    }
}

