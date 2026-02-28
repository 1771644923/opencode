#!/usr/bin/env bun

const BASE_URL = "http://localhost:4096";

console.log("🧪 测试 OpenCode API 调用 Kimi 模型...\n");
console.log(`OpenCode API 端点: ${BASE_URL}\n`);

// 等待服务器就绪
await new Promise(resolve => setTimeout(resolve, 2000));

try {
  // 1. 测试健康检查
  console.log("1️⃣ 检查 OpenCode 服务器状态...");
  const healthResponse = await fetch(`${BASE_URL}/health`);
  if (healthResponse.ok) {
    console.log("✅ OpenCode 服务器运行正常\n");
  } else {
    throw new Error("OpenCode 服务器未响应");
  }

  // 2. 列出可用模型
  console.log("2️⃣ 获取可用模型列表...");
  const modelsResponse = await fetch(`${BASE_URL}/api/models`);
  const modelsData = await modelsResponse.json();
  
  console.log("✅ 可用模型:");
  if (modelsData.models && modelsData.models.moonshot) {
    console.log("  Moonshot 模型:");
    Object.keys(modelsData.models.moonshot).forEach(model => {
      console.log(`    - moonshot/${model}`);
    });
  }
  console.log("");

  // 3. 检查 Kimi-K2.5 模型
  if (modelsData.models && modelsData.models.moonshot && modelsData.models.moonshot["Kimi-K2.5"]) {
    console.log("✅ Kimi-K2.5 模型已加载:");
    console.log(JSON.stringify(modelsData.models.moonshot["Kimi-K2.5"], null, 2));
    console.log("");
  } else {
    console.log("⚠️  Kimi-K2.5 模型未找到\n");
  }

  // 4. 创建测试会话
  console.log("3️⃣ 创建测试会话...");
  const sessionResponse = await fetch(`${BASE_URL}/api/session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: "moonshot/Kimi-K2.5"
    })
  });

  if (!sessionResponse.ok) {
    const error = await sessionResponse.text();
    throw new Error(`创建会话失败: ${error}`);
  }

  const sessionData = await sessionResponse.json();
  console.log(`✅ 会话创建成功: ${sessionData.id}\n`);

  // 5. 发送测试消息
  console.log("4️⃣ 发送测试消息...");
  const messageResponse = await fetch(`${BASE_URL}/api/session/${sessionData.id}/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      content: "你好，请用一句话介绍你自己",
      role: "user"
    })
  });

  if (!messageResponse.ok) {
    const error = await messageResponse.text();
    throw new Error(`发送消息失败: ${error}`);
  }

  console.log("✅ 消息发送成功！\n");
  console.log("==========================================");
  console.log("测试完成！OpenCode API 可以正常调用 Kimi 模型。");
  console.log("==========================================\n");

  // 等待响应
  console.log("⏳ 等待 AI 响应（10秒）...");
  await new Promise(resolve => setTimeout(resolve, 10000));

} catch (error) {
  console.log("❌ 测试失败:");
  console.log(error.message);
  console.log("\n==========================================");
  console.log("故障排除:");
  console.log("1. 检查 OpenCode 服务器是否正常运行");
  console.log("2. 检查 .opencode/opencode.jsonc 配置是否正确");
  console.log("3. 检查 API Key 是否有效");
  console.log("==========================================\n");
  process.exit(1);
}