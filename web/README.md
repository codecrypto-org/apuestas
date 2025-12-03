# SportsBetting Web Application

Aplicación web descentralizada para apuestas deportivas construida con Next.js 16, React 19, TypeScript, viem y wagmi.

## 🚀 Características

### Funcionalidades Principales

- ✅ **Conexión con MetaMask**: Integración completa con MetaMask para interactuar con la blockchain
- ✅ **Ver Eventos**: Lista de todos los eventos deportivos con filtros por estado
- ✅ **Crear Eventos**: Cualquier usuario puede crear eventos con múltiples opciones de apuesta
- ✅ **Realizar Apuestas**: Apuesta en ETH en tus opciones favoritas
- ✅ **Mis Apuestas**: Visualiza todas tus apuestas y su estado
- ✅ **Retirar Ganancias**: Retira tus ganancias de apuestas ganadoras
- ✅ **Cancelar Apuestas**: Cancela tus apuestas antes del inicio del evento
- ✅ **Resolver Eventos**: Los creadores pueden declarar ganadores
- ✅ **Panel de Admin**: Funciones administrativas para el owner del contrato
- ✅ **Diseño Responsive**: Funciona perfectamente en desktop y móvil

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 16 (App Router)
- **React**: 19.2.0 con Server Components
- **TypeScript**: Tipado completo end-to-end
- **Blockchain**: viem 2.x para interacción con smart contracts
- **Wallet**: wagmi 2.x para gestión de wallets
- **Estado**: @tanstack/react-query para caché y estado asíncrono
- **Styling**: Tailwind CSS 4 con diseño moderno
- **Icons**: lucide-react
- **Utils**: date-fns para formateo de fechas

## 📦 Instalación

### Prerrequisitos

1. Node.js 18+ y npm
2. MetaMask instalado en tu navegador
3. Anvil corriendo localmente (ver instrucciones abajo)
4. Smart contract deployado en Anvil

### Pasos de Instalación

```bash
# Navegar al directorio web
cd web

# Instalar dependencias
npm install

# Compilar la aplicación
npm run build

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## ⚙️ Configuración

### 1. Configurar Anvil Local

El contrato debe estar deployado en Anvil con las siguientes especificaciones:

```bash
# En otra terminal, desde el directorio sc/
anvil --chain-id 3133731337 --port 55556
```

### 2. Configurar MetaMask

#### Agregar Red Personalizada

1. Abrir MetaMask
2. Click en el selector de redes (arriba)
3. Click en "Agregar red" > "Agregar una red manualmente"
4. Ingresar los siguientes datos:

```
Network Name: Anvil Local
RPC URL: http://127.0.0.1:55556
Chain ID: 3133731337
Currency Symbol: ETH
```

#### Importar Cuenta de Testing

Para testing, puedes importar una de las cuentas generadas por Anvil:

```
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

**⚠️ ADVERTENCIA**: Esta es una cuenta de testing pública. NUNCA uses esta private key en mainnet o con fondos reales.

### 3. Verificar Dirección del Contrato

Asegúrate de que la dirección del contrato en `lib/contract.ts` coincida con la dirección deployada:

```typescript
export const SPORTS_BETTING_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512' as Address;
```

## 🎮 Uso de la Aplicación

### Conectar Wallet

1. Abre la aplicación en `http://localhost:3000`
2. Click en "Conectar MetaMask"
3. Aprueba la conexión en MetaMask
4. Asegúrate de estar en la red "Anvil Local"

### Crear un Evento

1. Ve a la tab "Crear Evento"
2. Completa el formulario:
   - **Nombre**: ej. "Real Madrid vs Barcelona"
   - **Descripción**: Describe el evento
   - **Opciones**: Agrega al menos 2 opciones (ej: "Real Madrid", "Barcelona", "Empate")
   - **Fecha Límite**: Cuando termina el periodo de apuestas
3. Click en "Crear Evento"
4. Confirma la transacción en MetaMask
5. Espera la confirmación

### Realizar una Apuesta

1. En "Eventos", encuentra un evento abierto
2. Click en el evento para ver detalles
3. Selecciona tu opción preferida
4. Ingresa la cantidad en ETH
5. Click en "Apostar"
6. Confirma en MetaMask

### Ver Mis Apuestas

1. Ve a la tab "Mis Apuestas"
2. Verás todas tus apuestas con:
   - Estado del evento
   - Cantidad apostada
   - Ganancias potenciales (si ganaste)
   - Opciones para retirar o cancelar

### Retirar Ganancias

1. En "Mis Apuestas", busca apuestas con badge "¡Ganaste!"
2. Click en "Retirar Ganancias"
3. Confirma en MetaMask
4. Recibirás tu parte proporcional del pool

### Para Creadores de Eventos

#### Resolver un Evento

1. Ve al detalle de tu evento
2. En "Acciones del Creador", selecciona la opción ganadora
3. Click en "Resolver Evento"
4. Confirma en MetaMask

#### Cancelar un Evento

1. Ve al detalle de tu evento (antes del deadline)
2. Click en "Cancelar Evento"
3. Todos los apostadores podrán retirar sus fondos

### Panel de Administración (Solo Owner)

Si eres el owner del contrato, verás una tab adicional "Admin" con:

- **Actualizar Protocol Fee**: Cambiar el porcentaje de comisión (máx 5%)
- **Retirar Fees**: Retirar las comisiones acumuladas del protocolo
- **Pausar/Reanudar**: Control de emergencia del contrato

## 📁 Estructura del Proyecto

```
web/
├── app/
│   ├── event/[id]/
│   │   └── page.tsx         # Página de detalle de evento
│   ├── layout.tsx            # Layout principal con Web3Provider
│   ├── page.tsx              # Página de inicio
│   └── globals.css           # Estilos globales
├── components/
│   ├── AdminPanel.tsx        # Panel administrativo
│   ├── ConnectWallet.tsx     # Botón de conexión wallet
│   ├── CreateEventForm.tsx   # Formulario crear evento
│   ├── EventCard.tsx         # Tarjeta de evento
│   ├── EventDetail.tsx       # Detalles y acciones de evento
│   ├── EventList.tsx         # Lista de eventos con filtros
│   └── MyBets.tsx           # Lista de apuestas del usuario
├── hooks/
│   ├── useBets.ts           # Hooks para apuestas
│   └── useEvents.ts         # Hooks para eventos
├── lib/
│   ├── contract.ts          # Configuración del contrato
│   ├── SportsBettingABI.json # ABI del contrato
│   ├── utils.ts             # Utilidades de formateo
│   └── wagmi-config.ts      # Configuración de wagmi
└── providers/
    └── Web3Provider.tsx     # Provider de Web3
```

## 🎨 Características de Diseño

- **Tema Oscuro**: Diseño moderno con gradientes
- **Glassmorphism**: Efectos de vidrio esmerilado
- **Responsive**: Mobile-first design
- **Animaciones**: Transiciones suaves
- **Estados Visuales**: Indicadores claros de carga y éxito/error

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo

# Producción
npm run build        # Compila para producción
npm run start        # Inicia servidor de producción

# Linting
npm run lint         # Ejecuta ESLint
```

## 🐛 Troubleshooting

### Error: "Wrong Network"

**Solución**: Asegúrate de que MetaMask esté conectado a la red "Anvil Local" (Chain ID: 3133731337)

### Error: "Contract not deployed"

**Solución**: Verifica que Anvil esté corriendo y que el contrato esté deployado en la dirección correcta

### Error: "Insufficient funds"

**Solución**: Importa una cuenta de Anvil con fondos o solicita ETH de testing

### MetaMask no se conecta

**Solución**: 
1. Recarga la página
2. Desconecta y vuelve a conectar en MetaMask
3. Verifica que la extensión esté actualizada

## 📊 Características Técnicas

### Hooks Personalizados

- `useEvent(eventId)`: Obtiene detalles de un evento
- `useAllEvents()`: Lista todos los eventos
- `useUserBets(address)`: Apuestas de un usuario
- `useIsContractOwner()`: Verifica si es owner
- `useCalculatePotentialWinnings(betId)`: Calcula ganancias

### Gestión de Estado

- **React Query**: Caché automático y refetch
- **wagmi**: Estado de wallet y contratos
- **Server Components**: Rendimiento optimizado

### Seguridad

- Validaciones exhaustivas en cliente
- Verificación de permisos (creator, owner)
- Manejo de errores robusto
- Prevención de double-spending (verificado en contrato)

## ⏰ Time Travel para Testing

La aplicación incluye un componente **"Time Travel"** para manipular el tiempo en Anvil y probar deadlines.

### Uso del Time Travel

1. Ve a la tab **"Time Travel"** en la aplicación
2. Opciones disponibles:
   - **Ver Tiempo Actual**: Muestra el timestamp de la blockchain
   - **Avanzar Tiempo**: Ingresa días/horas y avanza el tiempo
   - **Saltar a Fecha**: Selecciona una fecha específica
   - **Atajos Rápidos**: +1 hora, +1 día, +1 semana, +1 mes

### Comandos de Terminal

También puedes usar el script incluido:

```bash
# Dar permisos de ejecución (solo una vez)
chmod +x scripts/time-travel.sh

# Ver tiempo actual
./scripts/time-travel.sh now

# Avanzar 2 horas
./scripts/time-travel.sh hour 2

# Avanzar 1 día
./scripts/time-travel.sh day 1

# Ver ayuda completa
./scripts/time-travel.sh help
```

Ver **`GUIA_TIME_TRAVEL.md`** en la raíz del proyecto para documentación completa.

## 🚀 Próximas Mejoras

- [ ] Sistema de notificaciones toast
- [ ] Modo claro/oscuro
- [ ] Búsqueda y filtrado avanzado
- [ ] Gráficos de estadísticas
- [ ] Histórico de transacciones
- [ ] Soporte para múltiples redes
- [ ] Internacionalización (i18n)

## 📝 Notas

- La aplicación está configurada para funcionar con Anvil local
- Para producción, actualiza la configuración de red en `wagmi-config.ts`
- Los fees del protocolo se calculan automáticamente (default: 2%)
- Las ganancias se distribuyen proporcionalmente

## 🤝 Contribuir

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una branch para tu feature
3. Commit tus cambios
4. Push a la branch
5. Abre un Pull Request

## 📄 Licencia

MIT License - ver LICENSE para más detalles

---

**Desarrollado con ❤️ para la comunidad blockchain**
