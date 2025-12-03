# 🎲 SportsBetting - Plataforma de Apuestas Deportivas Descentralizada

[![Solidity](https://img.shields.io/badge/Solidity-^0.8.13-blue)](https://soliditylang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-34%2F34%20passing-success)](sc/test/SportsBetting.t.sol)

Plataforma completa de apuestas deportivas descentralizada construida con **Solidity**, **Next.js 16**, **React 19**, **TypeScript**, **viem** y **wagmi**.

## 🌟 Características Principales

- 🏆 **Modelo de Pool**: Distribución proporcional de ganancias entre ganadores
- 🔒 **Seguridad Multicapa**: ReentrancyGuard, Pausable, protección contra dobles retiros
- ⚡ **Actualización en Tiempo Real**: Datos refrescados cada 3 segundos
- 🎨 **UI Moderna**: Diseño responsive con Tailwind CSS 4
- 🔗 **Integración MetaMask**: Conexión fácil con wallets
- ⏰ **Time Travel**: Herramienta de testing para manipular tiempo en Anvil
- 👥 **Roles y Permisos**: Sistema de creadores, apostadores y administradores
- 📊 **Transparencia Total**: Toda la información visible en blockchain

## 🚀 Demo Rápido

```bash
# 1. Iniciar Anvil
cd sc
anvil --chain-id 3133731337 --port 55556

# 2. Deploy del contrato (en otra terminal)
forge script script/SportsBetting.s.sol:SportsBettingScript \
  --rpc-url http://localhost:55556 --broadcast

# 3. Iniciar frontend (en otra terminal)
cd web
npm install
npm run dev

# 4. Abrir http://localhost:3000
# 5. Conectar MetaMask (Chain ID: 3133731337)
# 6. ¡Crear eventos y apostar!
```

## 📁 Estructura del Proyecto

```
apuestas/
├── sc/                          # Smart Contracts (Solidity + Foundry)
│   ├── src/
│   │   └── SportsBetting.sol   # Contrato principal (468 líneas)
│   ├── test/
│   │   └── SportsBetting.t.sol  # 34 tests (100% passing)
│   └── script/
│       └── SportsBetting.s.sol  # Script de deploy
│
├── web/                         # Frontend (Next.js + React 19)
│   ├── app/                     # App Router de Next.js
│   ├── components/              # 8 componentes principales
│   ├── hooks/                   # Hooks personalizados
│   ├── lib/                     # Config, ABI, utilidades
│   └── providers/               # Web3Provider
│
├── scripts/
│   └── time-travel.sh          # Script para testing temporal
│
└── docs/                        # Documentación completa
    ├── GUIA_TIME_TRAVEL.md
    ├── EJEMPLO_USO_COMPLETO.md
    └── ...
```

## 🛠️ Stack Tecnológico

### Smart Contract
- **Solidity** ^0.8.13
- **Foundry** (Forge, Anvil, Cast)
- **OpenZeppelin** Contracts v5.x
- **ReentrancyGuard**, **Pausable**, **Ownable**

### Frontend
- **Next.js** 16.0.7 (App Router)
- **React** 19.2.0
- **TypeScript** 5.x
- **viem** 2.x (Blockchain interaction)
- **wagmi** 2.x (Wallet management)
- **TanStack Query** 5.x (State management)
- **Tailwind CSS** 4.x
- **lucide-react** (Icons)
- **date-fns** (Date formatting)

## 🎯 Funcionalidades

### Para Todos los Usuarios
- ✅ Conectar/desconectar MetaMask
- ✅ Ver eventos deportivos (con filtros por estado)
- ✅ Crear nuevos eventos
- ✅ Realizar apuestas en ETH
- ✅ Ver mis apuestas y estado
- ✅ Cancelar apuestas (antes del deadline)
- ✅ Retirar ganancias (distribución proporcional)
- ✅ Retirar fondos de eventos cancelados

### Para Creadores de Eventos
- ✅ Resolver eventos (declarar ganador)
- ✅ Cancelar eventos (antes del deadline)
- ✅ Bloquear eventos (no más apuestas)

### Para Admin (Owner del Contrato)
- ✅ Actualizar protocol fee (máx 5%)
- ✅ Retirar fees acumulados
- ✅ Pausar/reanudar contrato (emergencias)

### Para Testing
- ✅ Time Travel (manipular tiempo en Anvil)
- ✅ Ver timestamps de blockchain en tiempo real
- ✅ Comparación automática con deadlines

## 🔒 Seguridad

### Smart Contract
- ✅ **ReentrancyGuard**: Protección contra ataques de reentrancia
- ✅ **Campo amountWithdrawn**: Previene dobles retiros
- ✅ **Pausable**: Control de emergencias
- ✅ **Ownable**: Funciones administrativas protegidas
- ✅ **Checks-Effects-Interactions**: Patrón implementado
- ✅ **Overflow Protection**: Solidity ^0.8.x nativo

### Frontend
- ✅ Validación de red correcta (Chain ID)
- ✅ Verificación de permisos (creator, owner)
- ✅ Validaciones de formularios
- ✅ Manejo robusto de errores

## 📊 Testing

```bash
cd sc
forge test
```

**Resultados:**
```
✅ 34/34 tests passing
⏱️  ~2.5ms execution time
🔒 Security tests included
```

**Cobertura:**
- Creación de eventos
- Apuestas y cancelaciones
- Resolución de eventos
- Retiro de ganancias
- Doble retiro (prevención)
- Funciones administrativas
- Casos edge y seguridad

## 🎨 Capturas de Pantalla

### Página Principal
- Dashboard con eventos activos
- Sistema de tabs (Eventos, Crear, Mis Apuestas, Admin)
- Reloj de blockchain en header

### Detalle de Evento
- Información completa del evento
- Opciones con porcentajes y totales
- Formulario de apuestas
- Acciones del creador

### Time Travel
- Controles para avanzar tiempo
- Atajos rápidos
- Visualización de timestamps

## 📖 Documentación

- **[Smart Contract](sc/README_SPORTSBETTING.md)** - Documentación del contrato
- **[Frontend](web/README.md)** - Guía de la aplicación web
- **[Time Travel](GUIA_TIME_TRAVEL.md)** - Manipulación del tiempo
- **[Ejemplo Completo](EJEMPLO_USO_COMPLETO.md)** - Tutorial paso a paso
- **[Resumen Final](RESUMEN_FINAL.md)** - Overview completo

## 🚀 Instalación y Uso

### Prerrequisitos

- Node.js 18+
- Foundry (Forge, Anvil)
- MetaMask instalado

### Setup Rápido

```bash
# Clonar repositorio
git clone https://github.com/codecrypto-org/apuestas.git
cd apuestas

# 1. Iniciar Anvil
cd sc
anvil --chain-id 3133731337 --port 55556
# Deja esta terminal abierta

# 2. Deploy del contrato (nueva terminal)
cd sc
forge script script/SportsBetting.s.sol:SportsBettingScript \
  --rpc-url http://localhost:55556 --broadcast

# 3. Iniciar frontend (nueva terminal)
cd web
npm install
npm run dev

# 4. Abrir navegador
# http://localhost:3000
```

### Configurar MetaMask

1. Agregar red personalizada:
   - **Network Name**: Anvil Local
   - **RPC URL**: http://127.0.0.1:55556
   - **Chain ID**: 3133731337
   - **Currency**: ETH

2. Importar cuenta de testing:
   ```
   Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
   ⚠️ Solo para testing local - NUNCA en producción

## 📐 Arquitectura

### Smart Contract

```
SportsBetting.sol
├── Eventos
│   ├── createEvent()
│   ├── resolveEvent()
│   ├── cancelEvent()
│   └── lockEvent()
├── Apuestas
│   ├── placeBet()
│   ├── withdrawWinnings()
│   ├── cancelBet()
│   └── withdrawFromCancelledEvent()
└── Admin
    ├── setProtocolFee()
    ├── withdrawFees()
    ├── pause()
    └── unpause()
```

### Frontend

```
App
├── ConnectWallet (MetaMask integration)
├── BlockchainTime (Real-time blockchain clock)
├── EventList (Lista con filtros)
│   └── EventCard (Vista de evento)
├── EventDetail (Detalles y apuestas)
├── CreateEventForm (Crear eventos)
├── MyBets (Gestión de apuestas)
├── AdminPanel (Solo owner)
└── TimeTravel (Testing tool)
```

## 💰 Modelo Económico

### Distribución de Ganancias

```
Pool Total: 10 ETH
├── Protocol Fee: 0.2 ETH (2%)
└── Para Ganadores: 9.8 ETH
    └── Distribución proporcional:
        ├── Usuario 1 (apostó 3 ETH): 3/4 × 9.8 = 7.35 ETH
        └── Usuario 2 (apostó 1 ETH): 1/4 × 9.8 = 2.45 ETH
```

### Fees
- Default: **2%**
- Máximo: **5%**
- Configurable por owner

## 🧪 Testing Avanzado

### Time Travel

```bash
# Usando el componente web
1. Ir a tab "Time Travel"
2. Avanzar tiempo necesario
3. Los datos se actualizan automáticamente

# Usando terminal
./scripts/time-travel.sh day 1    # Avanzar 1 día
./scripts/time-travel.sh hour 2   # Avanzar 2 horas
./scripts/time-travel.sh now      # Ver tiempo actual
```

## 📈 Características Técnicas

- **Auto-refresh**: Datos actualizados cada 3 segundos
- **Sin caché obsoleta**: `staleTime: 0`
- **Tiempo basado en blockchain**: No usa tiempo del navegador
- **Responsive**: Mobile-first design
- **Type-safe**: TypeScript end-to-end
- **Gas optimizado**: Contratos eficientes

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 License

MIT License - ver [LICENSE](LICENSE) para detalles

## 👨‍💻 Autor

Desarrollado para **codecrypto-org**

## 🙏 Agradecimientos

- OpenZeppelin para contratos seguros
- Foundry para excelentes herramientas de desarrollo
- Next.js y React por el framework moderno
- viem y wagmi por la integración Web3

## 📞 Soporte

- 📖 [Documentación Completa](RESUMEN_FINAL.md)
- 🐛 [Reportar Issues](https://github.com/codecrypto-org/apuestas/issues)
- 💬 [Discusiones](https://github.com/codecrypto-org/apuestas/discussions)

---

**⭐ Si te gusta el proyecto, dale una estrella en GitHub!**

**🚀 Repositorio**: https://github.com/codecrypto-org/apuestas

