# While 节点正确配置指南

## 🚨 重要：必须形成循环！

While节点的loop输出**必须连接回While节点的输入**，才能依次处理所有数据！

## 正确的工作流配置步骤

### 步骤1: 创建数据源

添加 **Code** 节点，生成测试数据：

```javascript
return [
  { json: { id: 1, name: "Alice", value: 100 } },
  { json: { id: 2, name: "Bob", value: 200 } },
  { json: { id: 3, name: "Charlie", value: 300 } },
  { json: { id: 4, name: "David", value: 400 } },
  { json: { id: 5, name: "Eve", value: 500 } }
];
```

### 步骤2: 添加While节点

1. 添加 While 节点
2. 将Code节点连接到While节点
3. 设置参数：
   - **Batch Size**: `1` （每次处理1个item）

### 步骤3: 添加处理节点

1. 添加另一个 **Code** 节点（用于处理数据）
2. 将While节点的 **loop输出**（第一个输出）连接到这个Code节点
3. 代码：

```javascript
const item = $input.first().json;

return [{
  json: {
    id: item.id,
    name: item.name,
    originalValue: item.value,
    doubledValue: item.value * 2,
    processed: true
  }
}];
```

### 步骤4: 🔥 关键！形成循环

**将处理节点的输出，连接回While节点的输入**

```
While (loop) → Process Code → While (input)
      ↑__________________________|
```

### 步骤5: 添加完成输出

1. 添加一个节点查看最终结果
2. 将While节点的 **done输出**（第二个输出）连接到这个节点

## 完整连接图

```
┌──────────────┐
│  Code节点    │ (生成5个items)
│(测试数据源)  │
└──────┬───────┘
       │
       ↓
┌──────────────┐  ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ┐
│ While 节点   │                                    │
│ Batch Size:1 │                                    │
└──┬────────┬──┘                                    │
   │        │                                       │
loop│        │done                                  │
   │        │                                       │
   ↓        ↓                                       │
┌─────────┐ ┌─────────────┐                        │
│ Process │ │ Final       │                        │
│  Code   │ │ Results     │                        │
└────┬────┘ └─────────────┘                        │
     │                                              │
     └─────────────────────────────────────────────┘
```

## 执行流程说明

1. Code节点生成5个items → While节点
2. While从loop输出第1个item → Process Code处理
3. Process Code输出 → 回到While节点
4. While从loop输出第2个item → Process Code处理
5. Process Code输出 → 回到While节点
6. While从loop输出第3个item → Process Code处理
7. Process Code输出 → 回到While节点
8. While从loop输出第4个item → Process Code处理
9. Process Code输出 → 回到While节点
10. While从loop输出第5个item → Process Code处理
11. Process Code输出 → 回到While节点
12. While检测到所有数据处理完成 → 从done输出 → Final Results

**总共执行次数：**
- While节点：6次（初始化1次 + 5次循环）
- Process Code：5次

## 预期结果

在Final Results节点应该看到5个处理过的items：

```json
[
  { "id": 1, "name": "Alice", "originalValue": 100, "doubledValue": 200, "processed": true },
  { "id": 2, "name": "Bob", "originalValue": 200, "doubledValue": 400, "processed": true },
  { "id": 3, "name": "Charlie", "originalValue": 300, "doubledValue": 600, "processed": true },
  { "id": 4, "name": "David", "originalValue": 400, "doubledValue": 800, "processed": true },
  { "id": 5, "name": "Eve", "originalValue": 500, "doubledValue": 1000, "processed": true }
]
```

## 常见错误

### ❌ 错误1: 没有连接回While

```
Code → While (loop) → Process → [没有连回While]
```

结果：只处理第一个item

### ❌ 错误2: 连接到了done输出而不是loop输出

```
Code → While (done) → Process → While
```

结果：只处理最后一个item

### ✅ 正确配置

```
Code → While (loop) → Process → While (input)
            (done) → Final Results
```

## 调试检查清单

- [ ] Batch Size 设置为 1
- [ ] While的loop输出连接到Process节点
- [ ] Process节点的输出连接回While的输入（形成循环）
- [ ] While的done输出连接到Final Results节点
- [ ] 执行工作流后，While节点显示执行了6次
- [ ] Process节点显示执行了5次
