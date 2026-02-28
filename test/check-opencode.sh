#!/bin/bash

echo "=========================================="
echo "检查 OpenCode 状态"
echo "=========================================="
echo ""

# 检查进程
echo "1️⃣ 检查 OpenCode 进程..."
if pgrep -f "bun.*opencode" > /dev/null; then
    echo "✅ OpenCode 进程正在运行"
    pgrep -f "bun.*opencode" | head -1
else
    echo "❌ OpenCode 进程未运行"
    echo "需要先启动: bun run --cwd packages/opencode ./src/index.ts --model moonshot/Kimi-K2.5 ."
    exit 1
fi

echo ""
echo "2️⃣ 检查端口 4096..."
if lsof -i :4096 > /dev/null 2>&1; then
    echo "✅ 端口 4096 已被占用"
    lsof -i :4096 | grep LISTEN
else
    echo "⚠️  端口 4096 未被占用"
fi

echo ""
echo "3️⃣ 检查配置文件..."
if [ -f ".opencode/opencode.jsonc" ]; then
    echo "✅ 配置文件存在: .opencode/opencode.jsonc"
    echo ""
    echo "当前配置:"
    grep -A 2 '"model"' .opencode/opencode.jsonc | head -3
    grep -A 5 '"moonshot"' .opencode/opencode.jsonc | head -6
else
    echo "❌ 配置文件不存在: .opencode/opencode.jsonc"
fi

echo ""
echo "=========================================="
echo "状态检查完成"
echo "=========================================="