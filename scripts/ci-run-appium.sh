#!/usr/bin/env bash
set -euo pipefail
TEST_DIR="${1:-appium-tests}"
appium --relaxed-security --allow-insecure chromedriver_autodownload > /tmp/appium.log 2>&1 &
APPIUM_PID=$!
trap 'kill $APPIUM_PID 2>/dev/null || true' EXIT
for i in $(seq 1 30); do
  if curl -sf http://127.0.0.1:4723/status >/dev/null; then
    break
  fi
  sleep 1
done
adb devices
if ! npm --prefix "$TEST_DIR" test; then
  echo "=== Appium Server Log (tail) ==="
  tail -n 80 /tmp/appium.log || true
  exit 1
fi
