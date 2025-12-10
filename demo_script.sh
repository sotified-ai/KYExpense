#!/bin/bash

# Ensure jq is installed or handle parsing manually? MVP script use simple grep/awk if jq missing?
# Assuming bash environment (Git Bash on Windows or WSL)

BASE_URL="http://localhost:3000/api/v1"

echo "=== KYExpense Demo Script ==="

if [ ! -f "demo_samples/sample1.jpg" ]; then
  echo "Error: demo_samples/sample1.jpg not found. Please add a sample receipt."
  exit 1
fi

echo "[1] Uploading Receipt..."
# Using curl to upload
RESP=$(curl -s -X POST -F "file=@demo_samples/sample1.jpg" $BASE_URL/receipts/upload)
echo "Upload Response: $RESP"

# Extract ID (simple regex for demo)
RECEIPT_ID=$(echo $RESP | sed -n 's/.*"receipt_id":"\([^"]*\)".*/\1/p')

if [ -z "$RECEIPT_ID" ]; then
  echo "Failed to get receipt ID"
  exit 1
fi

echo "Receipt ID: $RECEIPT_ID"
echo "[2] Polling Status..."

STATUS="processing"
while [ "$STATUS" == "processing" ]; do
  sleep 2
  STATUS_RESP=$(curl -s $BASE_URL/receipts/$RECEIPT_ID)
  STATUS=$(echo $STATUS_RESP | sed -n 's/.*"status":"\([^"]*\)".*/\1/p')
  echo "Current Status: $STATUS"
  
  if [ "$STATUS" == "failed" ]; then
    echo "Processing failed."
    exit 1
  fi
done

echo "[3] Fetching Parsed Data..."
curl -s $BASE_URL/receipts/$RECEIPT_ID

echo ""
echo "[4] Exporting to JSON..."
curl -s $BASE_URL/receipts/$RECEIPT_ID/export > "receipt_export_$RECEIPT_ID.json"
echo "Saved to receipt_export_$RECEIPT_ID.json"

echo "Demo Complete."
