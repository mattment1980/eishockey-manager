#!/usr/bin/env bash
# P-25 (Bau): Fingerabdruck mit Schalter aus gegen die Basis vergleichen. Die neuen Felder Kondition und Frische und die
# Schemaversion 42 gehen dabei nicht in den Fingerabdruck ein (Verhalten gleich, nur das Format nicht). Entfällt mit dem Abbau von P25.ON.
# Aufruf: bash scripts/p25-fingerabdruck.sh [zusätzliche Felder, kommagetrennt]
set -euo pipefail
cd "$(dirname "$0")/.."
export EHM_FP_SCHEMA=41
export EHM_FP_DROP="conditioning,freshness${1:+,$1}"
out=$(mktemp)
npx tsx scripts/fingerprint.ts ki > "$out.ki" 2>/dev/null &
npx tsx scripts/fingerprint.ts manager > "$out.m" 2>/dev/null
wait
cat "$out.ki" "$out.m" | grep -E '^(Einzelspiel|Saison|Sommerpause|Folgesaison|Manager)' > "$out"
if diff <(sed 's/  */ /g' "$out") <(sed 's/  */ /g' scripts/fingerprint-basis.txt); then echo "✓ Fingerabdruck gleich der Basis (Schalter aus)"; else echo "✗ Fingerabdruck weicht ab"; exit 1; fi
