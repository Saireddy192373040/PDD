#!/usr/bin/env bash

set -u

android_dir="${1:-android}"
cd "$android_dir"
chmod +x gradlew

max_attempts=4
for attempt in $(seq 1 "$max_attempts"); do
  echo "Gradle Android build attempt ${attempt}/${max_attempts}"

  if ./gradlew assembleDebug --no-daemon --max-workers=2; then
    exit 0
  fi

  if [ "$attempt" -lt "$max_attempts" ]; then
    delay=$((30 * (2 ** (attempt - 1))))
    echo "Gradle build failed; retrying in ${delay} seconds..."
    sleep "$delay"
  fi
done

echo "Gradle Android build failed after ${max_attempts} attempts."
exit 1
