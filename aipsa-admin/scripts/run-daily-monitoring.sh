#!/bin/bash

set -u

cd "$HOME/barcode-app/aipsa-admin" || exit 1

LOG_DIR="$PWD/logs"
mkdir -p "$LOG_DIR"

RUN_LOG="$LOG_DIR/daily-monitoring.log"
SERVER_LOG="$LOG_DIR/monitoring-server.log"

echo "========================================" >> "$RUN_LOG"
echo "Monitoring started: $(date)" >> "$RUN_LOG"

# Read the monitoring secret without displaying it
SECRET=$(grep '^MONITORING_INTERNAL_SECRET=' .env.local \
  | head -n 1 \
  | cut -d '=' -f2- \
  | tr -d '"' \
  | tr -d "'")

if [ -z "$SECRET" ]; then
  echo "ERROR: Monitoring secret not found." >> "$RUN_LOG"
  exit 1
fi

# Start Admin server if it is not already running
if ! lsof -nP -iTCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Starting Admin server..." >> "$RUN_LOG"
  nohup npm run dev >> "$SERVER_LOG" 2>&1 < /dev/null &
fi

# Wait up to 120 seconds for the server
SERVER_READY=0

for i in $(seq 1 60); do
  if curl -sS -o /dev/null http://localhost:3000/; then
    SERVER_READY=1
    break
  fi
  sleep 2
done

if [ "$SERVER_READY" -ne 1 ]; then
  echo "ERROR: Admin server did not become ready." >> "$RUN_LOG"
  exit 1
fi

# Run monitoring
HTTP_CODE=$(curl -sS -o "$LOG_DIR/monitoring-response.log" \
  -w "%{http_code}" \
  -X POST http://localhost:3000/api/internal/monitoring/run \
  -H "Authorization: Bearer $SECRET" \
  -H "Content-Type: application/json")

echo "HTTP response: $HTTP_CODE" >> "$RUN_LOG"
cat "$LOG_DIR/monitoring-response.log" >> "$RUN_LOG"
echo "Monitoring finished: $(date)" >> "$RUN_LOG"

if [ "$HTTP_CODE" != "200" ]; then
  echo "ERROR: Monitoring request failed." >> "$RUN_LOG"
  exit 1
fi

echo "Monitoring request completed." >> "$RUN_LOG"
