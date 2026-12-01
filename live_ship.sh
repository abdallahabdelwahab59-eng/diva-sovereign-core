#!/bin/bash
read -p "Enter Vessel Name (e.g. MAERSK-EGYPT): " VSL
read -p "Enter Cargo Value USD (e.g. 5000000): " VAL
read -p "Enter Latitude (or press Enter for Random Sea): " LAT
read -p "Enter Longitude (or press Enter for Random Sea): " LON

if [ -z "$LAT" ] || [ -z "$LON" ]; then
  SPOTS=("21.5,38.2,RED_SEA_JEDDAH" "54.5,4.5,NORTH_SEA_STORM_ZONE" "36.1,-5.4,GIBRALTAR_STRAIT" "26.5,56.2,HORMUZ_STRAIT" "35.0,18.0,CENTRAL_MEDITERRANEAN")
  PICK=${SPOTS[$RANDOM % ${#SPOTS[@]}]}
  LAT=$(echo $PICK | cut -d',' -f1)
  LON=$(echo $PICK | cut -d',' -f2)
  ZN=$(echo $PICK | cut -d',' -f3)
else
  ZN="CUSTOM_COORDINATES_ZONE"
fi

VSL=${VSL:-DIVA-TITAN-$((RANDOM % 900 + 100))}
VAL=${VAL:-5000000}

echo -e "\nTracking $VSL at ($LAT, $LON) in $ZN..."
H="https://diva-core.com"
P="/api/logistics/live"
curl -s -X POST "$H$P" \
  -H "Content-Type: application/json" \
  -H "x-master-token: sandbox_secret_test_token_123" \
  -d "{\"vesselCode\":\"$VSL\",\"cargoValueUsd\":$VAL,\"lat\":$LAT,\"lon\":$LON,\"zone\":\"$ZN\"}"
echo -e "\n"
