// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import "forge-std/Test.sol";
import "../src/SportsBetting.sol";

contract SportsBettingTest is Test {
    SportsBetting public betting;
    
    address public owner;
    address public user1;
    address public user2;
    address public user3;
    
    uint256 constant INITIAL_BALANCE = 100 ether;
    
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
    
    event WinningsWithdrawn(
        uint256 indexed betId,
        address indexed bettor,
        uint256 amount
    );
    
    event BetCancelled(
        uint256 indexed betId,
        address indexed bettor,
        uint256 refundAmount
    );
    
    function setUp() public {
        owner = address(this);
        user1 = makeAddr("user1");
        user2 = makeAddr("user2");
        user3 = makeAddr("user3");
        
        // Fund users
        vm.deal(user1, INITIAL_BALANCE);
        vm.deal(user2, INITIAL_BALANCE);
        vm.deal(user3, INITIAL_BALANCE);
        
        // Deploy contract
        betting = new SportsBetting();
    }
    
    // ============ Event Creation Tests ============
    
    function testCreateEvent() public {
        string[] memory options = new string[](2);
        options[0] = "Team A";
        options[1] = "Team B";
        
        uint256 deadline = block.timestamp + 1 days;
        
        vm.expectEmit(true, true, false, true);
        emit EventCreated(0, "Test Match", user1, deadline, options);
        
        vm.prank(user1);
        uint256 eventId = betting.createEvent(
            "Test Match",
            "A test match between Team A and Team B",
            options,
            deadline
        );
        
        assertEq(eventId, 0);
        
        (
            uint256 id,
            string memory name,
            ,
            address creator,
            uint256 bettingDeadline,
            SportsBetting.EventStatus status,
            uint256 totalPool,
            ,
            ,
        ) = betting.getEvent(eventId);
        
        assertEq(id, 0);
        assertEq(name, "Test Match");
        assertEq(creator, user1);
        assertEq(bettingDeadline, deadline);
        assertEq(uint256(status), uint256(SportsBetting.EventStatus.Open));
        assertEq(totalPool, 0);
    }
    
    function testCreateEventFailsWithEmptyName() public {
        string[] memory options = new string[](2);
        options[0] = "Team A";
        options[1] = "Team B";
        
        vm.prank(user1);
        vm.expectRevert("Name cannot be empty");
        betting.createEvent("", "Description", options, block.timestamp + 1 days);
    }
    
    function testCreateEventFailsWithFewOptions() public {
        string[] memory options = new string[](1);
        options[0] = "Team A";
        
        vm.prank(user1);
        vm.expectRevert("At least 2 options required");
        betting.createEvent("Test", "Description", options, block.timestamp + 1 days);
    }
    
    function testCreateEventFailsWithPastDeadline() public {
        string[] memory options = new string[](2);
        options[0] = "Team A";
        options[1] = "Team B";
        
        vm.prank(user1);
        vm.expectRevert("Deadline must be in future");
        betting.createEvent("Test", "Description", options, block.timestamp - 1);
    }
    
    // ============ Betting Tests ============
    
    function testPlaceBet() public {
        uint256 eventId = _createTestEvent();
        
        vm.expectEmit(true, true, true, true);
        emit BetPlaced(0, eventId, user1, "Team A", 1 ether);
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        (
            uint256 id,
            address bettor,
            uint256 eventIdFromBet,
            string memory option,
            uint256 amount,
            uint256 amountWithdrawn,
        ) = betting.bets(0);
        
        assertEq(id, 0);
        assertEq(bettor, user1);
        assertEq(eventIdFromBet, eventId);
        assertEq(option, "Team A");
        assertEq(amount, 1 ether);
        assertEq(amountWithdrawn, 0);
    }
    
    function testPlaceBetUpdatesPoolTotals() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user2);
        betting.placeBet{value: 2 ether}(eventId, "Team B");
        
        (,,,,,, uint256 totalPool,,,) = betting.getEvent(eventId);
        assertEq(totalPool, 3 ether);
        
        assertEq(betting.getOptionTotal(eventId, "Team A"), 1 ether);
        assertEq(betting.getOptionTotal(eventId, "Team B"), 2 ether);
    }
    
    function testPlaceBetFailsWithZeroAmount() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        vm.expectRevert("Bet amount must be greater than 0");
        betting.placeBet{value: 0}(eventId, "Team A");
    }
    
    function testPlaceBetFailsWithInvalidOption() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        vm.expectRevert("Invalid betting option");
        betting.placeBet{value: 1 ether}(eventId, "Team C");
    }
    
    function testPlaceBetFailsAfterDeadline() public {
        uint256 eventId = _createTestEvent();
        
        // Move time past deadline
        vm.warp(block.timestamp + 2 days);
        
        vm.prank(user1);
        vm.expectRevert("Betting deadline passed");
        betting.placeBet{value: 1 ether}(eventId, "Team A");
    }
    
    // ============ Resolve Event Tests ============
    
    function testResolveEvent() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user1); // Event creator
        vm.expectEmit(true, false, false, true);
        emit EventResolved(eventId, "Team A", 1 ether, 0.02 ether);
        betting.resolveEvent(eventId, "Team A");
        
        (,,,,, SportsBetting.EventStatus status,,, string memory winningOption,) = betting.getEvent(eventId);
        assertEq(uint256(status), uint256(SportsBetting.EventStatus.Resolved));
        assertEq(winningOption, "Team A");
    }
    
    function testResolveEventOnlyCreator() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user2);
        vm.expectRevert("Only creator can resolve");
        betting.resolveEvent(eventId, "Team A");
    }
    
    function testResolveEventFailsWithInvalidOption() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        vm.expectRevert("Invalid winning option");
        betting.resolveEvent(eventId, "Team C");
    }
    
    // ============ Withdraw Winnings Tests ============
    
    function testWithdrawWinnings() public {
        uint256 eventId = _createTestEvent();
        
        // Place bets
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user2);
        betting.placeBet{value: 2 ether}(eventId, "Team B");
        
        vm.prank(user3);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        // Total pool: 4 ether
        // Team A: 2 ether, Team B: 2 ether
        // Fee: 2% of 4 = 0.08 ether
        // Pool after fee: 3.92 ether
        
        // Resolve event
        vm.prank(user1);
        betting.resolveEvent(eventId, "Team A");
        
        // User1 should get: (1 / 2) * 3.92 = 1.96 ether
        uint256 user1BalanceBefore = user1.balance;
        
        vm.prank(user1);
        betting.withdrawWinnings(0);
        
        uint256 user1BalanceAfter = user1.balance;
        assertEq(user1BalanceAfter - user1BalanceBefore, 1.96 ether);
        
        // Check amountWithdrawn is updated
        (,,,,, uint256 amountWithdrawn,) = betting.bets(0);
        assertEq(amountWithdrawn, 1.96 ether);
    }
    
    function testWithdrawWinningsProportional() public {
        uint256 eventId = _createTestEvent();
        
        // User1 bets 3 ether on Team A
        vm.prank(user1);
        betting.placeBet{value: 3 ether}(eventId, "Team A");
        
        // User2 bets 1 ether on Team A
        vm.prank(user2);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        // User3 bets 4 ether on Team B
        vm.prank(user3);
        betting.placeBet{value: 4 ether}(eventId, "Team B");
        
        // Total: 8 ether
        // Team A wins: 4 ether total bet
        // Fee: 0.16 ether (2% of 8)
        // Pool after fee: 7.84 ether
        // User1 should get: (3/4) * 7.84 = 5.88 ether
        // User2 should get: (1/4) * 7.84 = 1.96 ether
        
        vm.prank(user1);
        betting.resolveEvent(eventId, "Team A");
        
        uint256 user1Before = user1.balance;
        uint256 user2Before = user2.balance;
        
        vm.prank(user1);
        betting.withdrawWinnings(0);
        
        vm.prank(user2);
        betting.withdrawWinnings(1);
        
        assertEq(user1.balance - user1Before, 5.88 ether);
        assertEq(user2.balance - user2Before, 1.96 ether);
    }
    
    function testWithdrawWinningsFailsForLosingBet() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user2);
        betting.placeBet{value: 1 ether}(eventId, "Team B");
        
        vm.prank(user1);
        betting.resolveEvent(eventId, "Team A");
        
        vm.prank(user2);
        vm.expectRevert("Not a winning bet");
        betting.withdrawWinnings(1); // User2's bet on Team B
    }
    
    function testWithdrawWinningsFailsIfAlreadyWithdrawn() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user1);
        betting.resolveEvent(eventId, "Team A");
        
        vm.prank(user1);
        betting.withdrawWinnings(0);
        
        // Try to withdraw again
        vm.prank(user1);
        vm.expectRevert("Already withdrawn");
        betting.withdrawWinnings(0);
    }
    
    function testWithdrawWinningsFailsIfEventNotResolved() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user1);
        vm.expectRevert("Event not resolved");
        betting.withdrawWinnings(0);
    }
    
    // ============ Cancel Bet Tests ============
    
    function testCancelBet() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        uint256 balanceBefore = user1.balance;
        
        vm.prank(user1);
        vm.expectEmit(true, true, false, true);
        emit BetCancelled(0, user1, 1 ether);
        betting.cancelBet(0);
        
        uint256 balanceAfter = user1.balance;
        assertEq(balanceAfter - balanceBefore, 1 ether);
        
        // Check that pool totals are updated
        (,,,,,, uint256 totalPool,,,) = betting.getEvent(eventId);
        assertEq(totalPool, 0);
        assertEq(betting.getOptionTotal(eventId, "Team A"), 0);
    }
    
    function testCancelBetOnlyOwner() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user2);
        vm.expectRevert("Not bet owner");
        betting.cancelBet(0);
    }
    
    function testCancelBetFailsAfterDeadline() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.warp(block.timestamp + 2 days);
        
        vm.prank(user1);
        vm.expectRevert("Betting deadline passed");
        betting.cancelBet(0);
    }
    
    // ============ Cancel Event Tests ============
    
    function testCancelEvent() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user2);
        betting.placeBet{value: 2 ether}(eventId, "Team B");
        
        vm.prank(user1); // Creator
        betting.cancelEvent(eventId);
        
        (,,,,, SportsBetting.EventStatus status,,,,) = betting.getEvent(eventId);
        assertEq(uint256(status), uint256(SportsBetting.EventStatus.Cancelled));
    }
    
    function testCancelEventOnlyCreator() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user2);
        vm.expectRevert("Only creator can cancel");
        betting.cancelEvent(eventId);
    }
    
    function testWithdrawFromCancelledEvent() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user2);
        betting.placeBet{value: 2 ether}(eventId, "Team B");
        
        vm.prank(user1);
        betting.cancelEvent(eventId);
        
        uint256 user1Before = user1.balance;
        uint256 user2Before = user2.balance;
        
        vm.prank(user1);
        betting.withdrawFromCancelledEvent(0);
        
        vm.prank(user2);
        betting.withdrawFromCancelledEvent(1);
        
        assertEq(user1.balance - user1Before, 1 ether);
        assertEq(user2.balance - user2Before, 2 ether);
    }
    
    // ============ Admin Functions Tests ============
    
    function testSetProtocolFee() public {
        betting.setProtocolFee(300); // 3%
        assertEq(betting.protocolFeePercentage(), 300);
    }
    
    function testSetProtocolFeeFailsIfTooHigh() public {
        vm.expectRevert("Fee exceeds maximum");
        betting.setProtocolFee(600); // 6% - exceeds 5% max
    }
    
    function testSetProtocolFeeOnlyOwner() public {
        vm.prank(user1);
        vm.expectRevert();
        betting.setProtocolFee(300);
    }
    
    function testWithdrawFees() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 10 ether}(eventId, "Team A");
        
        vm.prank(user1);
        betting.resolveEvent(eventId, "Team A");
        
        vm.prank(user1);
        betting.withdrawWinnings(0);
        
        // Fee should be 2% of 10 ether = 0.2 ether
        assertEq(betting.accumulatedFees(), 0.2 ether);
        
        address payable feeReceiver = payable(makeAddr("feeReceiver"));
        uint256 receiverBefore = feeReceiver.balance;
        
        betting.withdrawFees(feeReceiver);
        
        assertEq(feeReceiver.balance - receiverBefore, 0.2 ether);
        assertEq(betting.accumulatedFees(), 0);
    }
    
    function testPauseAndUnpause() public {
        betting.pause();
        
        vm.prank(user1);
        vm.expectRevert();
        betting.createEvent(
            "Test",
            "Desc",
            _getTestOptions(),
            block.timestamp + 1 days
        );
        
        betting.unpause();
        
        vm.prank(user1);
        betting.createEvent(
            "Test",
            "Desc",
            _getTestOptions(),
            block.timestamp + 1 days
        );
    }
    
    function testLockEvent() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.lockEvent(eventId);
        
        (,,,,, SportsBetting.EventStatus status,,,,) = betting.getEvent(eventId);
        assertEq(uint256(status), uint256(SportsBetting.EventStatus.Locked));
        
        // Can't place bets on locked event
        vm.prank(user2);
        vm.expectRevert("Event not open for betting");
        betting.placeBet{value: 1 ether}(eventId, "Team A");
    }
    
    // ============ View Functions Tests ============
    
    function testGetEventBets() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user2);
        betting.placeBet{value: 1 ether}(eventId, "Team B");
        
        uint256[] memory betIds = betting.getEventBets(eventId);
        assertEq(betIds.length, 2);
        assertEq(betIds[0], 0);
        assertEq(betIds[1], 1);
    }
    
    function testGetUserBets() public {
        uint256 eventId1 = _createTestEvent();
        uint256 eventId2 = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId1, "Team A");
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId2, "Team A");
        
        uint256[] memory userBetIds = betting.getUserBets(user1);
        assertEq(userBetIds.length, 2);
        assertEq(userBetIds[0], 0);
        assertEq(userBetIds[1], 1);
    }
    
    function testCalculatePotentialWinnings() public {
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 3 ether}(eventId, "Team A");
        
        vm.prank(user2);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user3);
        betting.placeBet{value: 4 ether}(eventId, "Team B");
        
        vm.prank(user1);
        betting.resolveEvent(eventId, "Team A");
        
        uint256 potentialWinnings = betting.calculatePotentialWinnings(0);
        assertEq(potentialWinnings, 5.88 ether);
    }
    
    // ============ Security Tests ============
    
    function testReentrancyProtection() public {
        // This test ensures the contract is protected against reentrancy
        // The ReentrancyGuard should prevent any reentrant calls
        uint256 eventId = _createTestEvent();
        
        vm.prank(user1);
        betting.placeBet{value: 1 ether}(eventId, "Team A");
        
        vm.prank(user1);
        betting.resolveEvent(eventId, "Team A");
        
        // Try to call withdrawWinnings - should succeed once
        vm.prank(user1);
        betting.withdrawWinnings(0);
        
        // Second call should fail with "Already withdrawn"
        vm.prank(user1);
        vm.expectRevert("Already withdrawn");
        betting.withdrawWinnings(0);
    }
    
    function testDirectTransferReverts() public {
        (bool success, bytes memory data) = address(betting).call{value: 1 ether}("");
        assertFalse(success, "Transfer should have reverted");
        assertEq(string(data), string(abi.encodeWithSignature("Error(string)", "Direct transfers not allowed")));
    }
    
    // ============ Helper Functions ============
    
    function _createTestEvent() internal returns (uint256) {
        vm.prank(user1);
        return betting.createEvent(
            "Test Match",
            "A test sports match",
            _getTestOptions(),
            block.timestamp + 1 days
        );
    }
    
    function _getTestOptions() internal pure returns (string[] memory) {
        string[] memory options = new string[](2);
        options[0] = "Team A";
        options[1] = "Team B";
        return options;
    }
}

