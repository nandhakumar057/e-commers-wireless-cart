#!/bin/bash
# TEMPORARY helper for the browser smoke test — remove after use.
# Retries starting the ShopSphere API on port 5002 until MongoDB Atlas
# accepts the connection (user is whitelisting their IP), then holds it alive.
cd "/Users/nandha2006/E-commers website/server"
LOG=/tmp/shopsphere-api.log
rm -f "$LOG"
for i in $(seq 1 12); do
  echo "=== attempt $i ($(date +%T)) ===" >> "$LOG"
  PORT=5002 node server.js >> "$LOG" 2>&1 &
  SRV=$!
  ok=0
  for j in $(seq 1 20); do
    if ! kill -0 "$SRV" 2>/dev/null; then break; fi
    if curl -s -m 2 http://localhost:5002/api/health 2>/dev/null | grep -q "ShopSphere"; then
      echo "HEALTHY on attempt $i" >> "$LOG"
      ok=1
      break
    fi
    sleep 2
  done
  if [ "$ok" = "1" ]; then
    wait "$SRV"
    exit 0
  fi
  kill "$SRV" 2>/dev/null
  wait "$SRV" 2>/dev/null
  sleep 4
done
echo "GAVE UP after 12 attempts" >> "$LOG"
exit 1
