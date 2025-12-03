# Guía de Time Travel para Testing

Esta guía explica cómo manipular el tiempo en Anvil para probar el sistema de resolución de eventos y deadlines.

## 🎯 Propósito

Cuando creas un evento con una fecha límite en el futuro, necesitas poder "avanzar el tiempo" en la blockchain para:
- Probar que las apuestas se bloquean después del deadline
- Probar que los eventos se pueden resolver
- Simular escenarios temporales sin esperar tiempo real

## 🖥️ Método 1: Usar el Componente Web "Time Travel"

### Acceso
1. Abre la aplicación web en `http://localhost:3000`
2. Conecta tu wallet con MetaMask
3. Ve a la tab **"Time Travel"**

### Funciones Disponibles

#### Ver Tiempo Actual
- Click en "Ver Tiempo Actual de la Blockchain"
- Muestra el timestamp actual de Anvil

#### Avanzar Tiempo (Días/Horas)
1. Ingresa el número de días y horas que quieres avanzar
2. Click en "Avanzar Tiempo"
3. La blockchain avanzará ese tiempo

**Ejemplo:**
- Días: 0, Horas: 2 → Avanza 2 horas
- Días: 1, Horas: 0 → Avanza 1 día

#### Saltar a Fecha Específica
1. Selecciona una fecha y hora en el selector
2. La blockchain saltará a ese momento exacto

#### Atajos Rápidos
Botones preconfigurados:
- **+1 hora**: Avanza 1 hora
- **+1 día**: Avanza 1 día
- **+1 semana**: Avanza 7 días
- **+1 mes**: Avanza 30 días

## 💻 Método 2: Comandos de Terminal (cast)

### Comandos Básicos

#### Ver el tiempo actual
```bash
cast block latest --rpc-url http://localhost:55556 | grep timestamp
```

#### Avanzar tiempo (en segundos)
```bash
# Avanzar 1 hora (3600 segundos)
cast rpc evm_increaseTime 3600 --rpc-url http://localhost:55556
cast rpc evm_mine --rpc-url http://localhost:55556
```

```bash
# Avanzar 1 día (86400 segundos)
cast rpc evm_increaseTime 86400 --rpc-url http://localhost:55556
cast rpc evm_mine --rpc-url http://localhost:55556
```

#### Establecer timestamp específico
```bash
# Saltar a un timestamp específico
cast rpc evm_setNextBlockTimestamp 1734567890 --rpc-url http://localhost:55556
cast rpc evm_mine --rpc-url http://localhost:55556
```

### Conversión de Tiempo a Segundos

| Unidad | Segundos |
|--------|----------|
| 1 minuto | 60 |
| 5 minutos | 300 |
| 15 minutos | 900 |
| 30 minutos | 1800 |
| 1 hora | 3600 |
| 6 horas | 21600 |
| 12 horas | 43200 |
| 1 día | 86400 |
| 1 semana | 604800 |
| 1 mes (30 días) | 2592000 |

## 📋 Flujo de Trabajo para Testing

### Escenario 1: Probar Deadline de Apuestas

1. **Crear un evento con deadline en 1 hora:**
   ```
   Nombre: "Test Event"
   Deadline: Ahora + 1 hora
   ```

2. **Realizar algunas apuestas:**
   - Apuesta 1 ETH en "Opción A"
   - Apuesta 2 ETH en "Opción B"

3. **Avanzar el tiempo 2 horas:**
   - Opción A: Usar componente Time Travel → +2 horas
   - Opción B: Terminal →
     ```bash
     cast rpc evm_increaseTime 7200 --rpc-url http://localhost:55556
     cast rpc evm_mine --rpc-url http://localhost:55556
     ```

4. **Verificar que no se pueden hacer más apuestas:**
   - Intenta apostar → Debe fallar con "Betting deadline passed"

5. **Resolver el evento:**
   - Ve al detalle del evento
   - Como creador, selecciona la opción ganadora
   - Click en "Resolver Evento"

### Escenario 2: Probar Cancelación de Evento

1. **Crear evento con deadline en 2 días**

2. **Realizar apuestas**

3. **Avanzar 1 día** (antes del deadline)

4. **Cancelar el evento** (como creador)

5. **Verificar que los usuarios pueden retirar sus fondos**

### Escenario 3: Probar Múltiples Eventos

1. **Crear varios eventos con diferentes deadlines:**
   - Evento A: deadline en 1 hora
   - Evento B: deadline en 1 día
   - Evento C: deadline en 1 semana

2. **Realizar apuestas en todos**

3. **Avanzar tiempo progresivamente:**
   - +2 horas → Evento A expirado
   - +24 horas → Evento B expirado
   - +7 días → Evento C expirado

4. **Resolver cada evento cuando expire**

## 🔧 Comandos Útiles

### Script para Avanzar Tiempo Específico

Crea un archivo `scripts/time-travel.sh`:

```bash
#!/bin/bash

# Uso: ./time-travel.sh <segundos>
# Ejemplo: ./time-travel.sh 3600  (avanza 1 hora)

SECONDS=$1
RPC_URL="http://localhost:55556"

if [ -z "$SECONDS" ]; then
  echo "Uso: $0 <segundos>"
  echo "Ejemplo: $0 3600  (1 hora)"
  exit 1
fi

echo "Avanzando $SECONDS segundos..."
cast rpc evm_increaseTime $SECONDS --rpc-url $RPC_URL
cast rpc evm_mine --rpc-url $RPC_URL

echo "✓ Tiempo avanzado"
echo "Nuevo bloque minado"

# Mostrar timestamp actual
TIMESTAMP=$(cast block latest --rpc-url $RPC_URL | grep timestamp | awk '{print $2}')
echo "Timestamp actual: $TIMESTAMP"
date -r $TIMESTAMP
```

### Obtener Timestamp de una Fecha

```bash
# Linux/Mac
date -d "2025-12-31 23:59:59" +%s

# Mac (alternativa)
date -j -f "%Y-%m-%d %H:%M:%S" "2025-12-31 23:59:59" +%s
```

### Ver Deadline de un Evento

```bash
# Obtener información del evento 0
cast call 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 \
  "getEvent(uint256)(uint256,string,string,address,uint256,uint8,uint256,string[],string,uint256)" \
  0 \
  --rpc-url http://localhost:55556
```

## ⚠️ Advertencias Importantes

1. **Solo para Testing Local:**
   - Estas funciones SOLO funcionan con Anvil
   - NO funcionan en redes reales (Mainnet, Testnet)
   - NO usar en producción

2. **Reseteo de Anvil:**
   - Si reinicias Anvil, el tiempo se reinicia
   - Necesitarás re-deployar el contrato

3. **Minado de Bloques:**
   - Siempre ejecuta `evm_mine` después de cambiar el tiempo
   - Sin minar, el cambio no se aplica

4. **Transacciones Pendientes:**
   - El cambio de tiempo puede afectar transacciones pendientes
   - Asegúrate de que no hay transacciones en proceso

## 🎓 Ejemplos Prácticos

### Ejemplo 1: Test Completo de Evento

```bash
# 1. Ver tiempo actual
cast block latest --rpc-url http://localhost:55556

# 2. Crear evento (desde la web con deadline en 1 hora)

# 3. Realizar apuestas (desde la web)

# 4. Avanzar 2 horas
cast rpc evm_increaseTime 7200 --rpc-url http://localhost:55556
cast rpc evm_mine --rpc-url http://localhost:55556

# 5. Resolver evento (desde la web)

# 6. Verificar que se pueden retirar ganancias (desde la web)
```

### Ejemplo 2: Test de Cancelación

```bash
# 1. Crear evento con deadline en 24 horas

# 2. Realizar apuestas

# 3. Avanzar 12 horas (antes del deadline)
cast rpc evm_increaseTime 43200 --rpc-url http://localhost:55556
cast rpc evm_mine --rpc-url http://localhost:55556

# 4. Cancelar evento (desde la web)

# 5. Verificar reembolsos
```

## 📊 Monitoreo

### Ver Eventos del Contrato

```bash
# Ver logs de eventos
cast logs --from-block 0 --to-block latest \
  --address 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 \
  --rpc-url http://localhost:55556
```

### Verificar Estado de Evento

Usa la web para ver:
- Estado del evento (Open, Locked, Resolved, Cancelled)
- Tiempo restante hasta el deadline
- Pool total
- Distribución de apuestas

## 🚀 Tips Avanzados

1. **Automatizar Tests:**
   - Combina comandos de cast con scripts
   - Usa forge test con `vm.warp()` para tests automatizados

2. **Múltiples Escenarios:**
   - Mantén notas de timestamps importantes
   - Usa variables en scripts para facilitar cambios

3. **Debugging:**
   - Siempre verifica el tiempo actual antes y después
   - Usa console.log en el frontend para debugging

## 📝 Notas Finales

- El componente "Time Travel" en la web es la forma más fácil y visual
- Los comandos de terminal son útiles para scripts y automatización
- Ambos métodos son equivalentes en funcionalidad
- Recuerda que esto es solo para testing local con Anvil

---

**¡Ahora puedes probar todos los escenarios temporales de tu plataforma de apuestas!** 🎉

