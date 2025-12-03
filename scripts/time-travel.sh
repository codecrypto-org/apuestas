#!/bin/bash

# Script para manipular el tiempo en Anvil (solo testing)
# Uso: ./time-travel.sh <comando> [argumentos]

RPC_URL="http://localhost:55556"

function show_help() {
  cat << EOF
🕐 Time Travel - Manipulación de Tiempo en Anvil

USO:
  ./time-travel.sh <comando> [argumentos]

COMANDOS:
  now                    - Muestra el tiempo actual de la blockchain
  add <segundos>         - Avanza N segundos
  hour [N]              - Avanza N horas (default: 1)
  day [N]               - Avanza N días (default: 1)
  week [N]              - Avanza N semanas (default: 1)
  goto <timestamp>      - Salta a un timestamp específico
  help                  - Muestra esta ayuda

EJEMPLOS:
  ./time-travel.sh now                 # Ver tiempo actual
  ./time-travel.sh add 3600            # Avanzar 1 hora (3600 segundos)
  ./time-travel.sh hour 2              # Avanzar 2 horas
  ./time-travel.sh day 1               # Avanzar 1 día
  ./time-travel.sh week 1              # Avanzar 1 semana
  ./time-travel.sh goto 1734567890     # Saltar a timestamp específico

CONVERSIONES ÚTILES:
  1 hora    = 3600 segundos
  1 día     = 86400 segundos
  1 semana  = 604800 segundos
  1 mes     = 2592000 segundos (30 días)
EOF
}

function show_current_time() {
  echo "📅 Obteniendo tiempo actual de la blockchain..."
  TIMESTAMP=$(cast block latest --rpc-url $RPC_URL | grep timestamp | awk '{print $2}')
  
  if [ -z "$TIMESTAMP" ]; then
    echo "❌ Error: No se pudo obtener el timestamp"
    exit 1
  fi
  
  echo "⏰ Timestamp: $TIMESTAMP"
  echo "📆 Fecha: $(date -r $TIMESTAMP '+%Y-%m-%d %H:%M:%S')"
}

function advance_time() {
  SECONDS=$1
  
  if [ -z "$SECONDS" ] || ! [[ "$SECONDS" =~ ^[0-9]+$ ]]; then
    echo "❌ Error: Debes proporcionar un número válido de segundos"
    exit 1
  fi
  
  echo "⏩ Avanzando $SECONDS segundos..."
  
  cast rpc evm_increaseTime $SECONDS --rpc-url $RPC_URL > /dev/null 2>&1
  cast rpc evm_mine --rpc-url $RPC_URL > /dev/null 2>&1
  
  if [ $? -eq 0 ]; then
    HOURS=$(($SECONDS / 3600))
    DAYS=$(($SECONDS / 86400))
    
    if [ $DAYS -gt 0 ]; then
      REMAINING_HOURS=$((($SECONDS % 86400) / 3600))
      echo "✓ Tiempo avanzado: $DAYS días y $REMAINING_HOURS horas"
    else
      echo "✓ Tiempo avanzado: $HOURS horas"
    fi
    
    echo ""
    show_current_time
  else
    echo "❌ Error al avanzar el tiempo"
    exit 1
  fi
}

function goto_timestamp() {
  TIMESTAMP=$1
  
  if [ -z "$TIMESTAMP" ] || ! [[ "$TIMESTAMP" =~ ^[0-9]+$ ]]; then
    echo "❌ Error: Debes proporcionar un timestamp Unix válido"
    exit 1
  fi
  
  echo "🚀 Saltando al timestamp $TIMESTAMP..."
  
  cast rpc evm_setNextBlockTimestamp $TIMESTAMP --rpc-url $RPC_URL > /dev/null 2>&1
  cast rpc evm_mine --rpc-url $RPC_URL > /dev/null 2>&1
  
  if [ $? -eq 0 ]; then
    echo "✓ Blockchain avanzada a:"
    echo "📆 $(date -r $TIMESTAMP '+%Y-%m-%d %H:%M:%S')"
    echo ""
    show_current_time
  else
    echo "❌ Error al establecer el timestamp"
    exit 1
  fi
}

# Verificar que cast esté instalado
if ! command -v cast &> /dev/null; then
  echo "❌ Error: 'cast' no está instalado"
  echo "Instala Foundry: https://book.getfoundry.sh/getting-started/installation"
  exit 1
fi

# Procesar comando
COMMAND=${1:-help}

case $COMMAND in
  now)
    show_current_time
    ;;
    
  add)
    SECONDS=$2
    advance_time $SECONDS
    ;;
    
  hour)
    HOURS=${2:-1}
    SECONDS=$((HOURS * 3600))
    advance_time $SECONDS
    ;;
    
  day)
    DAYS=${2:-1}
    SECONDS=$((DAYS * 86400))
    advance_time $SECONDS
    ;;
    
  week)
    WEEKS=${2:-1}
    SECONDS=$((WEEKS * 604800))
    advance_time $SECONDS
    ;;
    
  goto)
    TIMESTAMP=$2
    goto_timestamp $TIMESTAMP
    ;;
    
  help|--help|-h)
    show_help
    ;;
    
  *)
    echo "❌ Comando desconocido: $COMMAND"
    echo ""
    show_help
    exit 1
    ;;
esac

