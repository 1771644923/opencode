# 自动化测试生成流水线实施指南

## 📋 概述

本文档说明如何将 OpenCode Agent 集成到 CI/CD 流水线中，实现代码变更时自动生成测试脚本。

## 🎯 功能特性

- ✅ 自动检测 API 路由和业务代码变更
- 🤖 使用 OpenCode Agent 智能分析代码
- 📝 生成符合项目规范的测试代码
- 💬 通过 PR 评论展示生成的测试
- 🔄 支持手动触发和自动触发

## 📁 文件结构

```
.github/
└── workflows/
    └── auto-test-generation.yml  # 主工作流配置
```

## 🚀 实施步骤

### 步骤 1: 确认前置条件

确保以下条件已满足：

1. **GitHub Secrets 配置**
   ```bash
   # 需要在 GitHub 仓库设置中配置以下密钥：
   ANTHROPIC_API_KEY  # Claude API 密钥
   GITHUB_TOKEN       # 已自动提供，无需配置
   ```

   配置路径：`Settings` → `Secrets and variables` → `Actions` → `New repository secret`

2. **依赖 Action**
   - `dorny/paths-filter@v3` - 用于检测文件路径变更

### 步骤 2: 工作流已自动部署

工作流文件 `.github/workflows/auto-test-generation.yml` 已创建完成，包含以下功能：

#### 2.1 触发方式

**自动触发**：
- PR 创建时（opened）
- PR 更新时（synchronize）
- PR 编辑时（edited）

**手动触发**：
- 在 GitHub Actions 页面手动运行
- 指定 PR 编号

#### 2.2 监控的文件路径

工作流会监控以下路径的变更：

```yaml
api:
  - 'packages/**/src/routes/api/**'    # API 路由
  - 'packages/**/app/api/**'           # API 目录
  - 'packages/**/pages/api/**'         # 页面 API

packages:
  - 'packages/*/src/**/*.ts'           # TypeScript 源码
  - 'packages/*/src/**/*.tsx'          # TypeScript JSX
```

#### 2.3 工作流程

```
1. detect-changes (检测变更)
   ├─ 检出代码
   ├─ 使用 paths-filter 检测变更类型
   └─ 获取变更文件列表

2. generate-tests (生成测试)
   ├─ 检出代码
   ├─ 设置 Bun 环境
   ├─ 安装 OpenCode
   ├─ 获取 PR 信息
   ├─ 调用 Agent 分析代码
   └─ 发布 PR 评论

3. summary (执行摘要)
   └─ 显示执行结果
```

### 步骤 3: 使用方法

#### 3.1 正常使用（自动触发）

创建或更新 PR 时，工作流会自动运行：

```bash
# 1. 创建分支
git checkout -b feat/new-api-endpoint

# 2. 修改代码（例如新增 API 路由）
# 创建或修改 packages/console/app/src/routes/api/ 新文件

# 3. 提交并推送
git add .
git commit -m "feat: add new API endpoint"
git push origin feat/new-api-endpoint

# 4. 创建 PR
# 在 GitHub 上创建 Pull Request

# 5. 等待工作流运行（约 2-5 分钟）
# 工作流会自动：
#   - 检测到 API 变更
#   - 分析代码
#   - 生成测试
#   - 在 PR 下添加评论
```

#### 3.2 手动触发

```bash
# 在 GitHub Actions 页面：
# 1. 进入 Actions 标签
# 2. 选择 "Auto Test Generation" 工作流
# 3. 点击 "Run workflow"
# 4. 输入 PR 编号
# 5. 点击 "Run workflow" 按钮
```

### 步骤 4: 查看生成的测试

工作流运行完成后，会在 PR 下添加一条评论，包含：

```
### 测试文件: packages/console/app/test/api/new-endpoint.test.ts

```typescript
import { describe, expect, test } from 'bun/test'
// ... 完整测试代码
```

---

### 测试文件: packages/console/app/test/unit/util.test.ts

```typescript
import { describe, expect, test } from 'bun/test'
// ... 完整测试代码
```
```

### 步骤 5: 应用生成的测试

```bash
# 1. 复制评论中的测试代码
# 2. 创建对应的测试文件
mkdir -p packages/console/app/test/api
touch packages/console/app/test/api/new-endpoint.test.ts

# 3. 粘贴测试代码到文件
# 4. 运行测试验证
bun test packages/console/app/test/api/new-endpoint.test.ts

# 5. 根据实际情况调整：
#    - Mock 数据
#    - 测试边界条件
#    - 断言逻辑

# 6. 提交测试代码
git add packages/console/app/test/
git commit -m "test: add tests for new API endpoint"
git push
```

## 🔧 配置自定义

### 修改监控路径

编辑 `.github/workflows/auto-test-generation.yml` 中的 `filters` 部分：

```yaml
- name: Detect API route changes
  id: filter
  uses: dorny/paths-filter@v3
  with:
    filters: |
      api:
        # 添加或修改你需要的路径
        - 'src/api/**'
        - 'api/**/*.ts'
```

### 修改 Agent 模型

在 `generate-tests` job 中修改模型：

```yaml
opencode run -m anthropic/claude-sonnet-4-5-20250514 -p "$PROMPT_FILE" > generated_tests.md
# 改为其他模型，例如：
# opencode run -m anthropic/claude-opus-4-5 -p "$PROMPT_FILE" > generated_tests.md
```

### 修改测试风格参考

在 prompt 中修改参考文件路径：

```bash
# 将 packages/console/app/test/rateLimiter.test.ts
# 改为你项目中其他测试文件
```

## 📊 监控和调试

### 查看工作流运行日志

```bash
# 在 GitHub 上：
# 1. 进入 PR 页面
# 2. 点击 "Checks" 标签
# 3. 点击 "Auto Test Generation"
# 4. 查看各个 job 的详细日志
```

### 常见问题

**问题 1: 工作流没有触发**
- 检查文件路径是否符合监控规则
- 确认 PR 状态（draft PR 可能不会触发）

**问题 2: 没有生成测试**
- 检查日志中是否有 API 变更检测
- 确认 ANTHROPIC_API_KEY 是否正确配置
- 查看是否有错误信息

**问题 3: 生成的测试无法运行**
- 检查 Mock 配置是否正确
- 确认依赖是否已安装
- 根据实际代码调整测试逻辑

## 🔒 安全配置

工作流已配置以下安全限制：

```yaml
OPENCODE_PERMISSION: '{ "bash": { "*": "deny", "gh*": "allow", "gh pr comment*": "deny" } }'
```

这意味着 Agent 只能：
- ✅ 读取代码
- ✅ 使用 gh API 查询信息
- ❌ 不能执行 bash 命令
- ❌ 不能直接修改 PR

## 📈 最佳实践

1. **人工审核**: 所有生成的测试都需要人工审核后再应用
2. **逐步完善**: 先生成基础测试，再逐步添加边界情况
3. **保持同步**: 代码变更时及时更新测试
4. **持续优化**: 定期 review 生成的测试质量，优化 prompt

## 🎓 扩展方向

未来可以考虑：

1. **自动创建测试文件**: 直接创建文件而不是评论
2. **测试覆盖率报告**: 生成覆盖率分析
3. **智能测试更新**: 检测现有测试并自动更新
4. **多框架支持**: 支持 Jest、Vitest 等其他测试框架
5. **性能测试生成**: 自动生成性能基准测试

## 📚 相关文档

- [GitHub Actions 文档](https://docs.github.com/en/actions)
- [OpenCode 文档](https://opencode.ai/docs)
- [Bun Test 文档](https://bun.sh/docs/test/writing)

## 🤝 贡献

如有问题或建议，欢迎提交 Issue 或 PR。