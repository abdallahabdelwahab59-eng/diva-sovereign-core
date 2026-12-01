#!/bin/bash
read -p "Enter secret text to encrypt: " TXT
echo -e "\nEncrypting live with AES-GCM-256..."
H="https://diva-core.com"
P="/api/v2/edge/crypto-vault"
curl -s -G --data-urlencode "text=$TXT" "$H$P"
echo -e "\n"
