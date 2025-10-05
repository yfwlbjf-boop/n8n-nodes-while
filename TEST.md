# While 节点测试指南

## 安装节点

1. 编译项目：
```bash
npm run build
```

2. 在N8N中安装插件：
   - 方法1：将整个项目文件夹复制到 `~/.n8n/custom/` 目录下
   - 方法2：发布到npm后在N8N社区节点中安装

## 测试工作流设置

### 步骤1: 创建测试数据

添加一个 **Code** 节点，使用以下代码生成测试数据：

```javascript
// 生成5个测试项
return [
  { json: { id: 1, name: "Alice", value: 100 } },
  { json: { id: 2, name: "Bob", value: 200 } },
  { json: { id: 3, name: "Charlie", value: 300 } },
  { json: { id: 4, name: "David", value: 400 } },
  { json: { id: 5, name: "Eve", value: 500 } }
];
```

### 步骤2: 添加While节点

1. 连接Code节点到While节点
2. 配置While节点：
   - **Batch Size**: 1 （每次处理1个item）

### 步骤3: 添加处理逻辑节点

在While节点的 **loop** 输出后添加一个Code节点来处理每个item：

```javascript
// 获取当前item
const item = $input.item.json;

// 处理数据（例如：将value翻倍）
return [{
  json: {
    id: item.id,
    name: item.name,
    value: item.value * 2,
    processed: true
  }
}];
```

### 步骤4: 连接回While节点

将处理节点的输出连接回While节点的输入（形成循环）

### 步骤5: 添加结果收集节点

在While节点的 **done** 输出后添加一个节点来查看最终结果（例如：Edit Fields或Code节点）

## 完整工作流结构

```
[Code: 生成测试数据]
         ↓
    [While节点] ← ← ← ← ← ←
         ↓ (loop)          ↑
    [Code: 处理数据]       ↑
         ↓                 ↑
         → → → → → → → → → ↑

    [While节点]
         ↓ (done)
    [查看最终结果]
```

## 预期结果

执行工作流后，你应该看到：

1. While节点会被执行5次（因为有5个items）
2. 每次循环都会处理1个item
3. 最终从done输出得到所有处理完的数据

### 预期输出数据：

```json
[
  { "id": 1, "name": "Alice", "value": 200, "processed": true },
  { "id": 2, "name": "Bob", "value": 400, "processed": true },
  { "id": 3, "name": "Charlie", "value": 600, "processed": true },
  { "id": 4, "name": "David", "value": 800, "processed": true },
  { "id": 5, "name": "Eve", "value": 1000, "processed": true }
]
```

## 测试不同的Batch Size

### 测试 Batch Size = 2

修改While节点配置：
- **Batch Size**: 2

预期：每次循环处理2个items，总共执行3次（2+2+1）

### 测试 Batch Size = 5

修改While节点配置：
- **Batch Size**: 5

预期：一次性处理所有5个items，只执行1次循环

## 简单测试（不需要循环）

如果只想快速验证节点能否正确分批输出数据：

1. **Code节点** 生成测试数据（同上）
2. **While节点**（Batch Size = 1）
3. 直接从While的loop或done输出查看数据

检查输出：
- loop输出应该每次只有1个item
- done输出应该在最后一批包含最后1个item

## 调试技巧

在处理节点中添加调试代码：

```javascript
const item = $input.item.json;

// 打印当前处理的item
console.log('Processing item:', item.id);

return [{
  json: {
    ...item,
    processedAt: new Date().toISOString()
  }
}];
```

查看N8N的执行日志可以看到每个item的处理过程。
