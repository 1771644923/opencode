#!/bin/bash

# Kimi API 测试 curl 命令

API_KEY="pk-34008311-7035-4727-800c-059e397dc2f7"
ENDPOINT="https://modelservice.jdcloud.com/v1/chat/completions"

echo "=========================================="
echo "Kimi API Curl 测试"
echo "=========================================="
echo ""
echo "API Key: ${API_KEY:0:20}..."
echo "Endpoint: $ENDPOINT"
echo "Model: Kimi-K2.5"
echo ""
echo "发送请求..."
echo ""

curl -X POST "$ENDPOINT" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "model": "Kimi-K2.5",
    "messages": [
      {
        "role": "user",
        "content": "你好，请简单介绍一下自己"
      }
    ],
    "max_tokens": 100,
    "temperature": 0.7
  }'

echo ""
echo ""
echo "=========================================="
echo "测试完成"
echo "=========================================="