#!/bin/bash
read -p "Enter Patient ID (from audience): " PID
read -p "Enter Heart Rate (from audience): " HR
PID=${PID:-GUEST-01}
HR=${HR:-75}
echo -e "\nSending live to DIVA Sovereign Core & D1 Database..."
H="https://diva-core.com"
P="/api/healthcare/process"
curl -s -X POST "$H$P" \
  -H "Content-Type: application/json" \
  -H "x-master-token: sandbox_secret_test_token_123" \
  -d "{\"patientId\":\"$PID\",\"heartRate\":$HR,\"status\":\"LIVE_AUDIENCE_TEST\"}"
echo -e "\n"
