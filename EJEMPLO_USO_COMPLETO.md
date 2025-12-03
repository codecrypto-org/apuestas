# 🎮 Ejemplo de Uso Completo - Tutorial Paso a Paso

Este tutorial te guía a través de un flujo completo de uso de la plataforma de apuestas deportivas, incluyendo la manipulación del tiempo para testing.

## 📋 Prerrequisitos

- ✅ Anvil corriendo en puerto 55556
- ✅ Smart contract deployado
- ✅ Aplicación web corriendo en http://localhost:3000
- ✅ MetaMask configurado con red Anvil Local

---

## 🚀 Parte 1: Configuración Inicial

### 1. Iniciar Anvil

```bash
cd sc
anvil --chain-id 3133731337 --port 55556
```

Deja esta terminal abierta.

### 2. Iniciar Aplicación Web

En una nueva terminal:

```bash
cd web
npm run dev
```

### 3. Conectar MetaMask

1. Abre http://localhost:3000
2. Click en "Conectar MetaMask"
3. Aprueba la conexión
4. Verifica que estés en la red "Anvil Local"

---

## 🎯 Parte 2: Crear un Evento

### Paso 1: Ir a "Crear Evento"

1. En la aplicación, click en la tab **"Crear Evento"**
2. Completa el formulario:

```
Nombre: Champions League Final
Descripción: Real Madrid vs Manchester City - Final de la Champions League 2025
Opciones:
  - Real Madrid
  - Manchester City
  - Empate
Fecha Límite: [Selecciona dentro de 1 hora]
```

### Paso 2: Confirmar Transacción

1. Click en "Crear Evento"
2. MetaMask se abrirá - **Confirma la transacción**
3. Espera la confirmación (unos segundos)
4. ✅ Verás "¡Evento creado exitosamente!"

### Paso 3: Verificar el Evento

1. Ve a la tab **"Eventos"**
2. Deberías ver tu nuevo evento con badge **"Abierto"** (verde)
3. Click en el evento para ver detalles

---

## 💰 Parte 3: Realizar Apuestas

### Con Usuario 1 (cuenta actual)

1. En el detalle del evento, selecciona **"Real Madrid"**
2. Ingresa: `0.5` ETH
3. Click en "Apostar"
4. Confirma en MetaMask
5. ✅ Apuesta registrada!

### Con Usuario 2 (otra cuenta)

Para probar con múltiples usuarios:

1. En MetaMask, cambia a otra cuenta de Anvil
2. Refresca la página
3. Conecta con la nueva cuenta
4. Ve al mismo evento
5. Apuesta `1` ETH en **"Manchester City"**
6. Confirma en MetaMask

### Con Usuario 3

1. Cambia a una tercera cuenta
2. Apuesta `0.3` ETH en **"Real Madrid"**
3. Ahora tienes:
   - Real Madrid: 0.8 ETH (dos apostadores)
   - Manchester City: 1 ETH (un apostador)
   - Pool Total: 1.8 ETH

---

## ⏰ Parte 4: Avanzar el Tiempo

El evento tiene un deadline en 1 hora. Para resolverlo, necesitas que pase el tiempo.

### Opción A: Usando el Componente Web

1. Ve a la tab **"Time Travel"**
2. Ingresa:
   - Días: `0`
   - Horas: `2`
3. Click en "Avanzar Tiempo"
4. ✅ Tiempo avanzado 2 horas
5. Click en "Ver Tiempo Actual" para verificar

### Opción B: Usando Terminal

```bash
# En una nueva terminal
cd /Users/joseviejo/2025/cc/apuestas

# Avanzar 2 horas
./scripts/time-travel.sh hour 2

# Verificar
./scripts/time-travel.sh now
```

### Verificar el Cambio

1. Ve a la tab **"Eventos"**
2. El evento debería mostrar "Expirado" en el tiempo restante
3. Click en el evento para ver detalles
4. Ya no se puede apostar (el formulario está deshabilitado)

---

## 🏆 Parte 5: Resolver el Evento

### Como Creador del Evento

1. **Asegúrate de estar con la cuenta que creó el evento** (Usuario 1)
2. Ve al detalle del evento
3. En "Acciones del Creador":
   - Selecciona la opción ganadora: **"Real Madrid"**
   - Click en "Resolver Evento"
4. Confirma en MetaMask
5. ✅ Evento resuelto!

### Verificar Resolución

El evento ahora mostrará:
- Estado: **"Resuelto"** (azul)
- Ganador: **"Real Madrid"** 🏆
- Las apuestas ganadoras están marcadas

---

## 💸 Parte 6: Retirar Ganancias

### Cálculo de Ganancias

Con los números de ejemplo:
- Pool total: 1.8 ETH
- Fee del protocolo (2%): 0.036 ETH
- Pool después de fee: 1.764 ETH
- Total apostado en Real Madrid: 0.8 ETH

**Usuario 1** (apostó 0.5 ETH):
- Proporción: 0.5 / 0.8 = 62.5%
- Ganancias: 1.764 * 0.625 = **1.1025 ETH**

**Usuario 3** (apostó 0.3 ETH):
- Proporción: 0.3 / 0.8 = 37.5%
- Ganancias: 1.764 * 0.375 = **0.6615 ETH**

### Retirar como Usuario 1

1. Ve a la tab **"Mis Apuestas"**
2. Encuentra tu apuesta con badge **"¡Ganaste!"**
3. Verás: "Ganancias: 1.1025 ETH"
4. Click en **"Retirar Ganancias"**
5. Confirma en MetaMask
6. ✅ ETH recibido en tu wallet!

### Retirar como Usuario 3

1. Cambia a la cuenta del Usuario 3 en MetaMask
2. Refresca la página y reconecta
3. Ve a **"Mis Apuestas"**
4. Click en **"Retirar Ganancias"**
5. Confirma en MetaMask
6. ✅ Recibido 0.6615 ETH!

### Usuario 2 (Perdió)

1. El Usuario 2 que apostó por Manchester City ve su apuesta con badge **"Perdiste"**
2. No puede retirar nada (perdió la apuesta)

---

## 🎛️ Parte 7: Funciones Administrativas

### Como Owner del Contrato

Si eres el owner (la cuenta que deployó el contrato), verás una tab **"Admin"**.

### Ver Estadísticas

1. Ve a la tab **"Admin"**
2. Verás:
   - **Protocol Fee Actual**: 2%
   - **Fees Acumulados**: 0.036 ETH (del evento resuelto)
   - **Estado del Contrato**: Activo

### Actualizar Protocol Fee

1. En "Actualizar Protocol Fee"
2. Ingresa: `300` (= 3%)
3. Click en "Actualizar Fee"
4. Confirma en MetaMask
5. ✅ Fee actualizado al 3%

### Retirar Fees

1. En "Retirar Fees"
2. Ingresa una dirección (tu wallet o cualquier otra)
3. Click en "Retirar 0.036 ETH"
4. Confirma en MetaMask
5. ✅ Fees retirados!

### Pausar Contrato (Emergencia)

1. En "Control de Emergencia"
2. Click en **"Pausar"**
3. Confirma en MetaMask
4. ✅ Contrato pausado - ninguna operación es posible

Para reanudar:
5. Click en **"Reanudar"**
6. Confirma en MetaMask
7. ✅ Contrato activo nuevamente

---

## 🔄 Parte 8: Escenarios Adicionales

### Cancelar una Apuesta

**Antes del deadline:**

1. Crea un nuevo evento con deadline en 24 horas
2. Realiza una apuesta
3. Ve a **"Mis Apuestas"**
4. Click en **"Cancelar Apuesta"**
5. Confirma en MetaMask
6. ✅ Reembolso completo recibido!

### Cancelar un Evento

**Como creador, antes del deadline:**

1. Ve al detalle de tu evento
2. En "Acciones del Creador", click en **"Cancelar Evento"**
3. Confirma la acción
4. Confirma en MetaMask
5. ✅ Evento cancelado!

**Como apostador:**
6. Ve a **"Mis Apuestas"**
7. Click en **"Retirar Reembolso"**
8. ✅ Fondos devueltos!

### Bloquear un Evento

**Como creador, antes del deadline:**

1. Ve al detalle de tu evento
2. Click en **"Bloquear Evento"**
3. Confirma en MetaMask
4. ✅ Evento bloqueado - no se aceptan más apuestas
5. Puedes resolverlo cuando quieras

---

## 📊 Parte 9: Monitoreo y Verificación

### Ver Todas las Apuestas de un Evento

1. Ve al detalle del evento
2. Verás las opciones con:
   - Porcentaje apostado
   - Cantidad total en ETH
   - Barra de progreso visual

### Ver Estado de tus Apuestas

1. Tab **"Mis Apuestas"**
2. Para cada apuesta verás:
   - Nombre del evento
   - Tu opción
   - Cantidad apostada
   - Estado (Ganaste, Perdiste, Pendiente, Cancelado)
   - Ganancias disponibles

### Ver Tiempo Restante

1. En cualquier evento abierto
2. Verás contador: "dentro de X horas" o "Expirado"
3. Usa Time Travel para avanzar el tiempo

---

## 🎓 Tips y Mejores Prácticas

### Para Testing

1. **Usa múltiples cuentas**: Importa varias cuentas de Anvil en MetaMask
2. **Time Travel**: No esperes tiempo real, usa Time Travel
3. **Verifica balances**: Usa MetaMask para ver cambios en balance
4. **Lee mensajes**: La app muestra confirmaciones y errores claros

### Para Debugging

1. **Console del navegador**: Abre DevTools (F12) para ver logs
2. **Terminal de Anvil**: Ve las transacciones en tiempo real
3. **MetaMask**: Revisa el historial de transacciones
4. **Estado del contrato**: Usa la tab Admin si eres owner

### Conversiones Útiles

```
0.01 ETH  = ~$30 USD (ejemplo)
0.1 ETH   = ~$300 USD
1 ETH     = ~$3000 USD
```

---

## 🐛 Solución de Problemas

### Error: "Wrong Network"

**Solución**: Cambia a la red "Anvil Local" en MetaMask

### No se puede apostar

**Verificar**:
- ¿El evento está abierto? (badge verde)
- ¿No ha expirado el deadline?
- ¿Tienes suficiente ETH?
- ¿Seleccionaste una opción?

### No puedo resolver el evento

**Verificar**:
- ¿Eres el creador del evento?
- ¿Pasó el deadline? (usa Time Travel si es necesario)
- ¿El evento no está ya resuelto?

### No veo mis ganancias

**Verificar**:
- ¿El evento está resuelto?
- ¿Apostaste por la opción ganadora?
- ¿Ya las retiraste antes?

---

## 📝 Checklist de Prueba Completa

- [ ] Conectar MetaMask
- [ ] Crear un evento
- [ ] Realizar al menos 3 apuestas (con diferentes cuentas y opciones)
- [ ] Usar Time Travel para avanzar el tiempo
- [ ] Resolver el evento
- [ ] Retirar ganancias (ganadores)
- [ ] Verificar que perdedores no pueden retirar
- [ ] Crear y cancelar un evento
- [ ] Crear y cancelar una apuesta
- [ ] Usar funciones de Admin (si eres owner)
- [ ] Pausar y reanudar contrato (si eres owner)

---

## 🎉 ¡Felicidades!

Has completado un flujo completo de uso de la plataforma de apuestas deportivas descentralizada.

**Ahora puedes:**
- Crear tus propios eventos
- Invitar a otros a apostar
- Gestionar eventos de forma descentralizada
- Experimentar con diferentes escenarios

**Siguientes pasos:**
- Explora la documentación completa en los archivos README
- Lee `GUIA_TIME_TRAVEL.md` para más detalles sobre manipulación del tiempo
- Experimenta con diferentes configuraciones de fees
- Prueba casos edge y límites del sistema

---

**¡Disfruta de tu plataforma de apuestas deportivas descentralizada!** 🚀🎲

