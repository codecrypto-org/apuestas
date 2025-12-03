# SportsBetting - Smart Contract para Apuestas Deportivas

Smart contract desarrollado en Solidity para la gestión de apuestas deportivas con modelo de pool.

## Características

### Modelo de Apuestas
- **Pool de Apuestas**: Todos los fondos van a un pool común y se distribuyen proporcionalmente a los ganadores
- **Creación Abierta**: Cualquier usuario puede crear eventos deportivos
- **Resolución por Creador**: El creador del evento es quien lo resuelve y declara el ganador
- **Pagos en ETH**: Las apuestas se realizan con ETH nativo

### Funcionalidades Principales

#### 1. Gestión de Eventos
- `createEvent()`: Crear eventos deportivos con múltiples opciones
- `cancelEvent()`: Cancelar eventos antes del inicio
- `lockEvent()`: Bloquear evento para no aceptar más apuestas
- `resolveEvent()`: Resolver evento y declarar ganador

#### 2. Gestión de Apuestas
- `placeBet()`: Realizar apuestas enviando ETH
- `cancelBet()`: Cancelar apuesta antes del inicio del evento
- `withdrawWinnings()`: Retirar ganancias proporcionales
- `withdrawFromCancelledEvent()`: Retirar fondos de eventos cancelados

#### 3. Funciones Administrativas
- `setProtocolFee()`: Ajustar fee del protocolo (máx. 5%)
- `withdrawFees()`: Retirar fees acumulados
- `pause()`/`unpause()`: Pausar/reanudar contrato en emergencias

### Seguridad

- ✅ **ReentrancyGuard**: Protección contra ataques de reentrancia
- ✅ **Pausable**: Capacidad de pausar el contrato en emergencias
- ✅ **Ownable**: Funciones administrativas protegidas
- ✅ **amountWithdrawn**: Campo que previene dobles retiros
- ✅ **Checks-Effects-Interactions**: Patrón implementado en todas las transferencias

## Deployment

### Contrato Deployado en Anvil Local

```
Dirección: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
Chain ID: 3133731337
RPC URL: http://localhost:55556
Protocol Fee: 2% (200/10000)
```

### Iniciar Anvil

```bash
anvil --chain-id 3133731337 --port 55556
```

### Deploy del Contrato

```bash
forge script script/SportsBetting.s.sol:SportsBettingScript \
  --rpc-url http://localhost:55556 \
  --broadcast
```

## Uso

### Crear un Evento

```solidity
string[] memory options = new string[](3);
options[0] = "Real Madrid";
options[1] = "Barcelona";
options[2] = "Draw";

uint256 eventId = betting.createEvent(
    "El Clasico",
    "Real Madrid vs Barcelona - La Liga",
    options,
    block.timestamp + 7 days  // Deadline para apostar
);
```

### Realizar una Apuesta

```bash
cast send <CONTRACT_ADDRESS> "placeBet(uint256,string)" 0 "Real Madrid" \
  --value 1ether \
  --private-key <YOUR_PRIVATE_KEY> \
  --rpc-url http://localhost:55556
```

### Resolver Evento

```bash
cast send <CONTRACT_ADDRESS> "resolveEvent(uint256,string)" 0 "Real Madrid" \
  --private-key <CREATOR_PRIVATE_KEY> \
  --rpc-url http://localhost:55556
```

### Retirar Ganancias

```bash
cast send <CONTRACT_ADDRESS> "withdrawWinnings(uint256)" <BET_ID> \
  --private-key <YOUR_PRIVATE_KEY> \
  --rpc-url http://localhost:55556
```

## Testing

El proyecto incluye 34 tests completos que cubren:

- ✅ Creación de eventos
- ✅ Colocación de apuestas
- ✅ Resolución de eventos
- ✅ Cálculo de ganancias proporcionales
- ✅ Retiro de ganancias
- ✅ Cancelación de apuestas y eventos
- ✅ Funciones administrativas
- ✅ Protección contra doble retiro
- ✅ Seguridad (reentrancy, pausable, etc.)

### Ejecutar Tests

```bash
forge test
```

### Tests con Verbose

```bash
forge test -vvv
```

## Estructura del Contrato

### Enums

```solidity
enum EventStatus {
    Open,       // Aceptando apuestas
    Locked,     // No más apuestas, esperando resultado
    Resolved,   // Resuelto con ganador
    Cancelled   // Cancelado
}
```

### Structs

#### Event
- `id`: ID único del evento
- `name`: Nombre del evento
- `description`: Descripción
- `creator`: Dirección del creador
- `bettingDeadline`: Timestamp límite para apostar
- `status`: Estado actual del evento
- `totalPool`: Total ETH en el pool
- `options`: Opciones de apuesta
- `winningOption`: Opción ganadora (después de resolver)
- `optionTotals`: Mapping de total apostado por opción
- `createdAt`: Timestamp de creación

#### Bet
- `id`: ID único de la apuesta
- `bettor`: Dirección del apostador
- `eventId`: ID del evento
- `option`: Opción elegida
- `amount`: Cantidad apostada en ETH
- `amountWithdrawn`: Cantidad retirada (previene dobles retiros)
- `timestamp`: Timestamp de la apuesta

## Cálculo de Ganancias

Las ganancias se calculan proporcionalmente:

```
winnings = (bet_amount / total_winning_option) * total_pool * (1 - protocol_fee)
```

**Ejemplo:**
- Pool total: 10 ETH
- Apostaste 3 ETH en "Real Madrid"
- Total apostado en "Real Madrid": 4 ETH
- Protocol fee: 2%
- Pool después de fee: 9.8 ETH
- Tus ganancias: (3 / 4) * 9.8 = 7.35 ETH

## Eventos Emitidos

- `EventCreated`: Cuando se crea un evento
- `BetPlaced`: Cuando se coloca una apuesta
- `EventResolved`: Cuando se resuelve un evento
- `EventCancelled`: Cuando se cancela un evento
- `BetCancelled`: Cuando se cancela una apuesta
- `WinningsWithdrawn`: Cuando se retiran ganancias
- `ProtocolFeeUpdated`: Cuando se actualiza el fee
- `FeesWithdrawn`: Cuando se retiran fees del protocolo

## Integración con Frontend

El contrato está listo para integrarse con el frontend Next.js usando:
- **viem**: Para interacción con el contrato
- **MetaMask**: Para conectar con Anvil
- Escuchar eventos emitidos por el contrato
- Actualizar UI en tiempo real

### Configuración MetaMask

1. Agregar red personalizada:
   - Network Name: Anvil Local
   - RPC URL: http://localhost:55556
   - Chain ID: 3133731337
   - Currency Symbol: ETH

2. Importar cuenta de testing de Anvil:
   - Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

## Gas Optimización

El contrato está optimizado para minimizar costos de gas:
- Uso eficiente de storage
- Eventos indexados para búsquedas eficientes
- Cálculos optimizados

## Licencia

MIT

