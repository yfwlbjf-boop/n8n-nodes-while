# While 插件发布到 NPM 指南

## 前置准备

### 1. 注册 NPM 账号

如果还没有NPM账号：
1. 访问 https://www.npmjs.com/signup
2. 注册账号（记住用户名、密码、邮箱）
3. 验证邮箱

### 2. 登录 NPM

在项目目录下执行：
```bash
npm login
```

输入：
- Username: 你的npm用户名
- Password: 你的密码
- Email: 你的邮箱
- 可能需要输入一次性验证码（如果开启了2FA）

验证登录状态：
```bash
npm whoami
```

应该显示你的用户名。

## 发布前准备

### 1. 检查 package.json

确保以下字段正确配置：

```json
{
  "name": "n8n-nodes-while",
  "version": "1.0.0",
  "description": "N8N node for while loop processing",
  "keywords": [
    "n8n-community-node-package",
    "n8n",
    "while",
    "loop"
  ],
  "license": "MIT",
  "homepage": "https://github.com/你的用户名/n8n-nodes-while",
  "author": {
    "name": "你的名字",
    "email": "你的邮箱"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/你的用户名/n8n-nodes-while.git"
  },
  "main": "index.js",
  "files": [
    "dist"
  ],
  "n8n": {
    "n8nNodesApiVersion": 1,
    "credentials": [],
    "nodes": [
      "dist/nodes/While/While.node.js"
    ]
  }
}
```

**重要字段说明**：

- **name**: 包名称，必须唯一
  - 检查名称是否可用：`npm view n8n-nodes-while`（如果显示404则可用）
  - 如果已被占用，改为 `n8n-nodes-while-你的用户名` 或 `@你的用户名/n8n-nodes-while`

- **version**: 版本号（遵循语义化版本）
  - 格式：主版本.次版本.修订号
  - 首次发布：`1.0.0`
  - 后续更新需递增版本号

- **keywords**: 必须包含 `n8n-community-node-package`
  - 这样N8N才能识别为社区节点

- **files**: 发布时包含的文件
  - 只包含 `dist` 目录（编译后的文件）
  - 不要包含源代码（除非你想开源）

- **n8n**: N8N特定配置
  - `nodes`: 节点入口文件路径（必须是dist目录下的编译后文件）

### 2. 创建 .npmignore 文件

在项目根目录创建 `.npmignore` 文件：

```
# 源代码
nodes/
*.ts
!dist/**/*.ts

# 配置文件
tsconfig.json
gulpfile.js

# 测试和文档
TEST.md
IMPORTANT_SETUP.md
ARRAY_FIELD_TEST.md
PROJECT_DOCUMENTATION.md
NPM_PUBLISH_GUIDE.md

# 开发文件
node_modules/
.git/
.gitignore
.vscode/
.idea/

# 日志
*.log
npm-debug.log*
```

**说明**：`.npmignore` 决定哪些文件不会被发布到npm，减小包体积。

### 3. 添加 README.md

创建 `README.md` 文件（这是npm包的主页说明）：

```markdown
# n8n-nodes-while

This is an n8n community node that allows you to loop through items one by one in your n8n workflows.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

### Community Nodes (Recommended)

1. Go to **Settings > Community Nodes**
2. Select **Install**
3. Enter `n8n-nodes-while` in **Enter npm package name**
4. Agree to the [risks](https://docs.n8n.io/integrations/community-nodes/risks/) of using community nodes
5. Select **Install**

### Manual installation

To get started install the package in your n8n root directory:

```bash
npm install n8n-nodes-while
```

For Docker-based deployments add the following line before the font installation command in your [n8n Dockerfile](https://github.com/n8n-io/n8n/blob/master/docker/images/n8n/Dockerfile):

```bash
RUN cd /usr/local/lib/node_modules/n8n && npm install n8n-nodes-while
```

## Features

- Loop through input items one by one
- Support for batch processing with configurable batch size
- Optional array field parameter to loop through array data
- Two outputs: `loop` (for iteration) and `done` (when complete)

## Usage

### Basic Loop

1. Add the While node to your workflow
2. Set **Batch Size** to 1 (process one item at a time)
3. Connect the **loop** output back to the While node input (create a loop)
4. Connect the **done** output to the next node

### Array Field Loop

If your input contains an array field:

```json
{
  "users": [
    { "id": 1, "name": "Alice" },
    { "id": 2, "name": "Bob" }
  ]
}
```

Set **Options → Array Field Name** to:
- Field name: `users`
- Or expression: `{{ $json.users }}`

## Parameters

- **Batch Size** (number): Number of items to process in each iteration (default: 1)
- **Options**:
  - **Reset** (boolean): Reset the loop state
  - **Array Field Name** (string): Field name or expression containing array to loop through

## Compatibility

Tested with n8n version 1.0+

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)
* [Example workflow](https://github.com/)

## License

MIT
```

### 4. 添加 LICENSE 文件

创建 `LICENSE` 文件（MIT许可证示例）：

```
MIT License

Copyright (c) 2025 你的名字

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 发布步骤

### 步骤1: 清理和构建

```bash
# 清理之前的构建（如果有）
rm -rf dist

# 重新安装依赖
npm install

# 构建项目
npm run build
```

确认 `dist` 目录已正确生成，包含：
```
dist/
└── nodes/
    └── While/
        ├── While.node.js
        └── While.node.json
```

### 步骤2: 测试打包内容

在发布前，先测试一下打包会包含哪些文件：

```bash
npm pack --dry-run
```

这会显示将要发布的文件列表，检查：
- ✅ 包含 `dist/` 目录
- ✅ 包含 `package.json`
- ✅ 包含 `README.md`
- ✅ 包含 `LICENSE`
- ❌ 不包含 `nodes/` 源代码目录
- ❌ 不包含 `node_modules/`
- ❌ 不包含测试文档

如果有问题，调整 `.npmignore` 文件。

### 步骤3: 创建本地测试包（可选）

生成实际的 .tgz 包文件：

```bash
npm pack
```

会生成类似 `n8n-nodes-while-1.0.0.tgz` 的文件。

可以在本地测试安装：
```bash
npm install ./n8n-nodes-while-1.0.0.tgz
```

### 步骤4: 发布到 NPM

**首次发布**：

```bash
npm publish
```

**如果使用了作用域包（@your-username/package-name）**：

```bash
npm publish --access public
```

### 步骤5: 验证发布

1. 访问 https://www.npmjs.com/package/n8n-nodes-while
2. 确认包已发布
3. 检查版本号、README显示是否正确

或使用命令行：
```bash
npm view n8n-nodes-while
```

## 更新版本

当你需要发布新版本时：

### 1. 修改代码后更新版本号

**手动修改**：
编辑 `package.json`，修改 `version` 字段

**或使用命令**：

```bash
# 修订号 +1 (1.0.0 -> 1.0.1)
npm version patch

# 次版本号 +1 (1.0.0 -> 1.1.0)
npm version minor

# 主版本号 +1 (1.0.0 -> 2.0.0)
npm version major
```

### 2. 重新构建

```bash
npm run build
```

### 3. 发布新版本

```bash
npm publish
```

## 常见问题

### Q1: 发布失败：403 Forbidden

**原因**：包名已被占用

**解决**：
- 检查包名是否已存在：`npm view 包名`
- 修改 `package.json` 中的 `name` 字段为唯一名称
- 或使用作用域包：`@your-username/n8n-nodes-while`

### Q2: 发布失败：需要验证邮箱

**解决**：
- 登录 npm 网站
- 查收验证邮件并点击验证链接

### Q3: 发布后在N8N中找不到节点

**检查**：
1. `package.json` 的 `keywords` 必须包含 `n8n-community-node-package`
2. `n8n.nodes` 路径是否正确指向编译后的 `.node.js` 文件
3. N8N是否重启

### Q4: 如何撤销已发布的版本？

**24小时内**可以撤销：
```bash
npm unpublish n8n-nodes-while@1.0.0
```

**警告**：不建议撤销已有用户使用的版本，应该发布修复版本。

### Q5: 如何发布beta版本？

```bash
# 设置版本为 1.0.0-beta.1
npm version 1.0.0-beta.1

# 发布带tag
npm publish --tag beta
```

用户安装beta版本：
```bash
npm install n8n-nodes-while@beta
```

## 发布检查清单

发布前检查：

- [ ] 代码已编译：`npm run build`
- [ ] `package.json` 中的信息正确
  - [ ] name 唯一
  - [ ] version 正确
  - [ ] keywords 包含 `n8n-community-node-package`
  - [ ] author、homepage、repository 已填写
- [ ] README.md 已创建且内容完整
- [ ] LICENSE 文件已创建
- [ ] `.npmignore` 已配置
- [ ] 已登录npm：`npm whoami`
- [ ] 本地测试通过：`npm pack --dry-run`
- [ ] （可选）创建Git标签：`git tag v1.0.0`

全部检查通过后，执行：
```bash
npm publish
```

## 发布后的推广

### 1. 在N8N社区分享

- 发帖到 N8N 社区论坛：https://community.n8n.io/
- 分享到 N8N Discord 频道

### 2. 创建GitHub仓库

1. 在GitHub创建仓库
2. 推送代码
3. 在 `package.json` 中更新 `repository` 和 `homepage` 字段
4. 创建发布说明（Release Notes）

### 3. 更新package.json添加仓库信息

发布第一版后，更新：
```json
{
  "homepage": "https://github.com/your-username/n8n-nodes-while",
  "repository": {
    "type": "git",
    "url": "https://github.com/your-username/n8n-nodes-while.git"
  }
}
```

然后发布 1.0.1 版本：
```bash
npm version patch
npm run build
npm publish
```

## 维护建议

1. **版本管理**：使用语义化版本
   - Bug修复：patch (1.0.0 -> 1.0.1)
   - 新功能（向后兼容）：minor (1.0.0 -> 1.1.0)
   - 破坏性更改：major (1.0.0 -> 2.0.0)

2. **CHANGELOG.md**：记录每个版本的变更

3. **响应问题**：及时回复GitHub Issues和npm上的问题

4. **保持更新**：跟随N8N版本更新，确保兼容性

## 安全建议

1. **启用2FA**（两步验证）：
   ```bash
   npm profile enable-2fa auth-and-writes
   ```

2. **不要泄露敏感信息**：
   - 检查代码中没有API密钥、密码
   - 使用 `.npmignore` 排除敏感文件

3. **定期更新依赖**：
   ```bash
   npm audit
   npm audit fix
   ```

## 总结

完整的发布流程：

```bash
# 1. 准备
npm login
npm whoami

# 2. 更新package.json（name, version, author等）

# 3. 创建必要文件
# - README.md
# - LICENSE
# - .npmignore

# 4. 构建
npm run build

# 5. 测试打包
npm pack --dry-run

# 6. 发布
npm publish

# 7. 验证
npm view n8n-nodes-while
```

祝发布顺利！
