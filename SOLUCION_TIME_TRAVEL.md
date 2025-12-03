# ⚠️ Problema y Solución: Eventos no Expiran Después de Time Travel

## 🐛 Problema Identificado

Cuando avanzas el tiempo usando Time Travel, el tiempo de la blockchain cambia correctamente, pero **los eventos no se muestran como expirados** en el frontend.

### ¿Por Qué Sucede?

El problema es el **caché de React Query**:

1. La aplicación obtiene los datos de eventos y los guarda en caché
2. Cuando avanzas el tiempo en Anvil, solo cambia el timestamp de la blockchain
3. El frontend sigue mostrando los datos en caché (no reconsulta automáticamente)
4. Los cálculos de "tiempo restante" usan el timestamp viejo del caché

## ✅ Solución Rápida

**Después de avanzar el tiempo, SIEMPRE refresca la página:**

### Opción 1: Botón de Refresh (Recomendado)

1. Después de usar Time Travel, verás un botón azul: **"Refrescar Página y Ver Cambios"**
2. Click en ese botón
3. ✅ La página se recarga y verás los eventos actualizados

### Opción 2: Manual

1. Después de avanzar el tiempo en Time Travel
2. Presiona `F5` o `Cmd+R` (Mac) / `Ctrl+R` (Windows)
3. ✅ La página se recarga con datos frescos

### Opción 3: Automático

Cuando avanzas el tiempo, aparecerá un popup preguntando:
```
"Tiempo avanzado exitosamente. ¿Quieres refrescar la página para ver los cambios?"
```
- Click en **OK** → La página se refresca automáticamente
- Click en **Cancelar** → Tendrás que refrescar manualmente después

## 📋 Flujo Correcto de Uso

### Paso a Paso

1. **Crear evento** con deadline en 1 hora
2. **Realizar apuestas** (opcional)
3. **Ir a Time Travel**
4. **Avanzar 2 horas**
   ```
   Días: 0
   Horas: 2
   → Click "Avanzar Tiempo"
   ```
5. **IMPORTANTE: Refrescar la página** ← Este es el paso crítico
   - Click en el botón azul "Refrescar Página"
   - O acepta el popup de confirmación
   - O presiona F5
6. **Verificar** que el evento muestra "Expirado"
7. **Resolver** el evento (como creador)

## 🎯 Verificación Rápida

### Cómo Saber si el Tiempo Avanzó Correctamente

En Time Travel, después de avanzar:

1. Click en **"Ver Tiempo Actual de la Blockchain"**
2. Verás algo como:
   ```
   ⏰ Timestamp: 1733234567
   📆 Fecha: 2025-12-04 15:30:00
   ```
3. **Compara con el deadline de tu evento**
4. Si el timestamp actual > deadline del evento = debería estar expirado

### Cómo Verificar en Terminal

```bash
# Ver timestamp actual de Anvil
cast block latest --rpc-url http://localhost:55556 | grep timestamp

# Ver deadline del evento (reemplaza 0 con el ID del evento)
cast call 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 \
  "getEvent(uint256)" 0 \
  --rpc-url http://localhost:55556
```

Si timestamp actual > deadline = evento expirado ✅

## 🔧 Solución Técnica (Explicación)

### El Problema del Caché

React Query mantiene un caché de 60 segundos (configurado en `Web3Provider.tsx`):

```typescript
staleTime: 60 * 1000, // 1 minuto
```

Cuando avanzas el tiempo en Anvil:
- ✅ Blockchain: timestamp actualizado
- ❌ Frontend: usa datos en caché (timestamp viejo)

### Por Qué No Se Puede Actualizar Automáticamente

No es posible detectar automáticamente cuando cambia el tiempo en Anvil porque:
1. No hay eventos que Anvil emita cuando usas `evm_increaseTime`
2. El frontend no puede saber que el tiempo cambió en la blockchain
3. React Query no invalida el caché automáticamente

### Alternativas Consideradas

❌ **Polling continuo**: Malgasta recursos y gas
❌ **Invalidar caché automáticamente**: No sabe cuándo hacerlo
✅ **Refresh manual después de Time Travel**: Simple y efectivo

## 💡 Tips y Mejores Prácticas

### 1. Siempre Refresca Después de Time Travel

```
Time Travel → Avanzar Tiempo → ✅ REFRESCAR PÁGINA → Ver cambios
```

### 2. Usa el Botón Azul

El botón "Refrescar Página y Ver Cambios" está diseñado específicamente para esto. Úsalo siempre después de cambiar el tiempo.

### 3. Verifica el Tiempo Actual

Antes de refrescar, usa "Ver Tiempo Actual" para confirmar que el tiempo avanzó correctamente.

### 4. Espera la Confirmación

Cuando avances el tiempo:
1. Espera el mensaje verde "✓ Tiempo avanzado"
2. Luego refresca

### 5. Planifica el Tiempo

Calcula cuánto tiempo necesitas avanzar:

```
Deadline del evento: 14:00
Hora actual:         12:00
Necesitas avanzar:   2 horas + margen (3 horas total)
```

Avanza un poco más de lo necesario para asegurarte.

## 🎮 Ejemplo Completo con Time Travel

### Escenario: Testing de Resolución de Evento

```bash
# 1. Crear evento en la web
Deadline: Ahora + 1 hora (ej: 14:00)

# 2. Realizar apuestas
Usuario 1: 1 ETH en "Opción A"
Usuario 2: 2 ETH en "Opción B"

# 3. Ver tiempo actual
Time Travel → "Ver Tiempo Actual"
→ Muestra: 13:00 (1 hora antes del deadline)

# 4. Avanzar el tiempo
Time Travel → Días: 0, Horas: 2
→ Click "Avanzar Tiempo"
→ Mensaje: "✓ Tiempo avanzado: 2 horas"

# 5. ⚠️ PASO CRÍTICO: Refrescar
Click en "Refrescar Página y Ver Cambios"
O presiona F5

# 6. Verificar
Ir a "Eventos" → Tu evento debería mostrar:
- Tiempo restante: "Expirado" ❌
- Estado: Abierto (pero no se puede apostar)

# 7. Resolver
Como creador:
- Ir al detalle del evento
- Seleccionar ganador
- Resolver evento
✅ Ahora los ganadores pueden retirar
```

## 🔄 Alternativa: Usar Terminal

Si prefieres usar comandos de terminal:

```bash
# 1. Avanzar tiempo
./scripts/time-travel.sh hour 2

# 2. ⚠️ IMPORTANTE: Refrescar la página web
# Ve al navegador y presiona F5

# 3. Verificar que funcionó
./scripts/time-travel.sh now
```

El refresh de página es **SIEMPRE necesario**, no importa si usas la interfaz web o terminal para avanzar el tiempo.

## ❓ Preguntas Frecuentes

### ¿Por qué no se actualiza automáticamente?

Por diseño. React Query cachea los datos para mejorar el rendimiento. El frontend no puede detectar automáticamente cambios en el tiempo de Anvil.

### ¿Puedo configurar un refresh automático?

Sí, pero consumiría muchos recursos. La solución actual (refresh manual) es más eficiente y da control al usuario.

### ¿Esto afecta el contrato?

No, el contrato en blockchain funciona correctamente. Solo es un tema de visualización en el frontend.

### ¿Pasa lo mismo en producción?

No, porque en producción el tiempo avanza naturalmente (no hay Time Travel). El caché de React Query funciona perfectamente en ese caso.

## 🎓 Resumen

1. **Time Travel funciona correctamente** en la blockchain
2. **El frontend necesita refrescar** para ver los cambios
3. **Siempre refresca después de usar Time Travel**
4. **Usa el botón azul** o acepta el popup de confirmación
5. **Verifica con "Ver Tiempo Actual"** antes de resolver eventos

---

**Recuerda: Time Travel cambia la blockchain, pero el frontend necesita refrescarse para verlo** 🔄

