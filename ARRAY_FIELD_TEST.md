# While 节点 - Array Field 参数测试指南

## 新增功能说明

While节点现在支持可选的 **Array Field Name** 参数：

- **不设置此参数**：循环处理输入的items（原有功能）
- **设置此参数**：从输入数据的指定字段中提取数组，循环处理该数组

## 测试场景1：不使用 Array Field（原有功能）

### 测试数据

Code节点：
```javascript
return [
  { json: { id: 1, name: "Alice" } },
  { json: { id: 2, name: "Bob" } },
  { json: { id: 3, name: "Charlie" } }
];
```

### While节点配置
- **Batch Size**: 1
- **Array Field Name**: 留空（不填写）

### 预期结果
循环处理3个items，每次处理1个

## 测试场景2：使用 Array Field 处理数组

### 测试数据

Code节点：
```javascript
return [{
  json: {
    users: [
      { id: 1, name: "Alice", age: 25 },
      { id: 2, name: "Bob", age: 30 },
      { id: 3, name: "Charlie", age: 35 },
      { id: 4, name: "David", age: 40 }
    ],
    metadata: {
      total: 4,
      source: "database"
    }
  }
}];
```

### While节点配置
- **Batch Size**: 1
- **Options → Array Field Name**: `users`

### 预期结果
- 循环处理 `users` 数组中的4个元素
- 每次输出1个用户对象

### 每次循环输出的数据格式
```json
{
  "id": 1,
  "name": "Alice",
  "age": 25
}
```

## 测试场景3：处理简单数组（数字或字符串）

### 测试数据

Code节点：
```javascript
return [{
  json: {
    numbers: [10, 20, 30, 40, 50],
    description: "Test numbers"
  }
}];
```

### While节点配置
- **Batch Size**: 1
- **Options → Array Field Name**: `numbers`

### 预期结果
循环处理5个数字，每次输出格式：
```json
{
  "value": 10
}
```

简单值（非对象）会被包装成 `{ value: 元素值 }` 格式

## 测试场景4：处理字符串数组

### 测试数据

Code节点：
```javascript
return [{
  json: {
    colors: ["red", "green", "blue", "yellow"],
    type: "color-list"
  }
}];
```

### While节点配置
- **Batch Size**: 1
- **Options → Array Field Name**: `colors`

### 预期结果
循环处理4个颜色，每次输出：
```json
{ "value": "red" }
{ "value": "green" }
{ "value": "blue" }
{ "value": "yellow" }
```

## 完整测试工作流示例

### 工作流结构
```
[Code: 生成包含数组的数据]
         ↓
    [While节点] ← ← ← ← ← ← ← ← ←
         ↓ (loop)               ↑
    [Code: 处理每个数组元素]   ↑
         ↓                      ↑
         → → → → → → → → → → → ↑

    [While节点]
         ↓ (done)
    [查看最终结果]
```

### Code节点（生成数据）
```javascript
return [{
  json: {
    products: [
      { id: "P1", name: "Laptop", price: 1000 },
      { id: "P2", name: "Mouse", price: 25 },
      { id: "P3", name: "Keyboard", price: 75 }
    ],
    store: "Tech Store"
  }
}];
```

### While节点配置
- **Batch Size**: 1
- **Options → Array Field Name**: `products`

### Process Code节点（处理每个产品）
```javascript
const product = $input.first().json;

return [{
  json: {
    productId: product.id,
    productName: product.name,
    originalPrice: product.price,
    discountedPrice: product.price * 0.9, // 9折
    processed: true
  }
}];
```

### 最终输出（在done节点）
```json
[
  {
    "productId": "P1",
    "productName": "Laptop",
    "originalPrice": 1000,
    "discountedPrice": 900,
    "processed": true
  },
  {
    "productId": "P2",
    "productName": "Mouse",
    "originalPrice": 25,
    "discountedPrice": 22.5,
    "processed": true
  },
  {
    "productId": "P3",
    "productName": "Keyboard",
    "originalPrice": 75,
    "discountedPrice": 67.5,
    "processed": true
  }
]
```

## 错误处理

### 错误1: 字段不存在
如果设置了 `Array Field Name: "invalid"`，但输入数据中没有这个字段：

**错误信息**: `Field "invalid" not found in input data`

### 错误2: 字段不是数组
如果设置了 `Array Field Name: "store"`，但该字段是字符串而不是数组：

**错误信息**: `Field "store" is not an array`

## 实际应用场景

### 场景1: 处理API返回的用户列表
```javascript
// API返回
{
  "status": "success",
  "data": [
    { "userId": 1, "email": "user1@example.com" },
    { "userId": 2, "email": "user2@example.com" }
  ],
  "total": 2
}

// Array Field Name 设置为: data
```

### 场景2: 处理订单中的商品列表
```javascript
// 订单数据
{
  "orderId": "ORD-12345",
  "items": [
    { "sku": "SKU-001", "quantity": 2 },
    { "sku": "SKU-002", "quantity": 1 }
  ],
  "customer": "John Doe"
}

// Array Field Name 设置为: items
```

### 场景3: 批量处理文件路径
```javascript
// 文件列表
{
  "files": [
    "/path/to/file1.txt",
    "/path/to/file2.txt",
    "/path/to/file3.txt"
  ],
  "directory": "/path/to"
}

// Array Field Name 设置为: files
// 每次循环会输出: { "value": "/path/to/file1.txt" }
```

## 对比两种模式

| 模式 | Array Field Name | 输入数据 | 循环内容 |
|------|------------------|----------|----------|
| 模式1 | 留空 | 多个items | 循环处理每个item |
| 模式2 | 设置字段名 | 单个item包含数组 | 循环处理数组中的每个元素 |

### 模式1示例
```javascript
// 输入：3个items
[
  { json: { id: 1 } },
  { json: { id: 2 } },
  { json: { id: 3 } }
]
// 循环3次，每次处理1个item
```

### 模式2示例
```javascript
// 输入：1个item，包含数组
[{
  json: {
    items: [1, 2, 3]
  }
}]
// Array Field Name: "items"
// 循环3次，每次处理数组中的1个元素
```
