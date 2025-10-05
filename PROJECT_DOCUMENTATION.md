# N8N While Node - 完整项目文档

## 项目概述

本项目实现了一个N8N自定义节点 **While**，用于在N8N工作流中循环处理数据。该节点类似于N8N官方的 **Loop Over Items (Split in Batches)** 节点，但增加了可选的数组字段参数支持。

## 核心功能

### 1. 基本循环功能
- 将输入的多个items按批次（batch）依次输出
- 通过循环连接实现对每个item的逐个处理
- 支持自定义批次大小（Batch Size）

### 2. 双输出机制
- **loop 输出**（第一个输出）：循环未完成时，输出当前批次的数据
- **done 输出**（第二个输出）：循环完成时，输出最后一批数据

### 3. 数组字段支持（扩展功能）
- 支持从输入数据的指定字段中提取数组进行循环
- 支持两种方式：字段名字符串 或 表达式
- 支持对象数组和简单值数组

## 技术实现

### 项目结构

```
N8N_while/
├── package.json                    # 项目配置文件
├── tsconfig.json                   # TypeScript配置
├── gulpfile.js                     # 构建配置
├── nodes/
│   └── While/
│       ├── While.node.ts          # 节点主要实现
│       └── While.node.json        # 节点元数据
└── dist/                          # 编译输出目录
```

### 关键文件说明

#### 1. package.json
```json
{
  "name": "n8n-nodes-while",
  "version": "1.0.0",
  "n8n": {
    "n8nNodesApiVersion": 1,
    "nodes": [
      "dist/nodes/While/While.node.js"
    ]
  }
}
```

**关键配置**：
- `n8nNodesApiVersion`: N8N节点API版本
- `nodes`: 指定节点编译后的路径

#### 2. While.node.ts - 节点实现核心

### 节点描述（INodeTypeDescription）

```typescript
description: INodeTypeDescription = {
  displayName: 'While',
  name: 'while',
  icon: 'fa:sync-alt',
  group: ['transform'],
  version: 1,
  inputs: ['main'],
  outputs: ['main', 'main'],  // 双输出
  outputNames: ['loop', 'done'],
  properties: [...]
}
```

**关键点**：
- `outputs: ['main', 'main']`: 定义两个输出
- `outputNames: ['loop', 'done']`: 输出名称
- `properties`: 定义节点参数

### 节点参数定义

```typescript
properties: [
  {
    displayName: 'Batch Size',
    name: 'batchSize',
    type: 'number',
    default: 1,
    description: 'The number of items to return with each iteration',
    typeOptions: {
      minValue: 1,
    },
  },
  {
    displayName: 'Options',
    name: 'options',
    type: 'collection',
    default: {},
    options: [
      {
        displayName: 'Reset',
        name: 'reset',
        type: 'boolean',
        default: false,
      },
      {
        displayName: 'Array Field Name',
        name: 'arrayField',
        type: 'string',
        default: '',
        placeholder: 'items',
      }
    ]
  }
]
```

**参数说明**：
- **Batch Size**: 每次循环返回的item数量
- **Reset**: 是否重置节点状态
- **Array Field Name**: 可选的数组字段名或表达式

### 核心执行逻辑（execute方法）

#### 第一步：获取输入和参数

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][] | null> {
  const items = this.getInputData();
  const batchSize = this.getNodeParameter('batchSize', 0, 1) as number;
  const options = this.getNodeParameter('options', 0, {}) as {
    reset?: boolean;
    arrayField?: string;
  };

  const nodeContext = this.getContext('node');
  const returnData: INodeExecutionData[] = [];
```

**关键API**：
- `this.getInputData()`: 获取输入数据
- `this.getNodeParameter()`: 获取节点参数
- `this.getContext('node')`: 获取节点上下文（用于保存状态）

#### 第二步：判断是否首次运行

```typescript
const isFirstRun = nodeContext.items === undefined ||
                   nodeContext.currentRunIndex === undefined ||
                   options.reset === true;
```

**判断依据**：
- `nodeContext.items === undefined`: 上下文中没有保存的items
- `nodeContext.currentRunIndex === undefined`: 没有当前索引
- `options.reset === true`: 用户手动重置

#### 第三步：初始化（仅首次运行）

```typescript
if (isFirstRun) {
  nodeContext.currentRunIndex = 0;
  let itemsToLoop: INodeExecutionData[] = [];

  // 处理数组字段参数
  if (options.arrayField !== undefined && options.arrayField !== null && options.arrayField !== '') {
    let arrayData: any;

    // 支持直接传入数组（表达式）
    if (Array.isArray(options.arrayField)) {
      arrayData = options.arrayField;
    }
    // 支持字段名字符串
    else if (typeof options.arrayField === 'string') {
      const fieldName = options.arrayField.trim();
      if (fieldName !== '') {
        if (items.length > 0 && items[0].json[fieldName]) {
          arrayData = items[0].json[fieldName];
        } else {
          throw new Error(`Field "${fieldName}" not found in input data`);
        }
      }
    }

    // 转换数组为INodeExecutionData格式
    if (Array.isArray(arrayData)) {
      itemsToLoop = arrayData.map((element, index) => ({
        json: typeof element === 'object' && element !== null ? element : { value: element },
        pairedItem: { item: 0 },
      }));
    } else {
      throw new Error('The provided value is not an array');
    }
  } else {
    // 使用输入items
    itemsToLoop = items;
  }

  nodeContext.maxRunIndex = Math.ceil(itemsToLoop.length / batchSize);

  // 深拷贝items到上下文
  nodeContext.items = itemsToLoop.map((item) => ({
    json: { ...item.json },
    binary: item.binary,
  }));
}
```

**关键实现**：
1. **数组字段处理**：支持表达式和字段名两种方式
2. **数据格式化**：将简单值（数字、字符串）包装为对象格式
3. **深拷贝**：使用对象展开运算符复制数据，避免引用问题
4. **上下文保存**：将所有items保存到nodeContext，确保循环时数据不丢失

#### 第四步：提取当前批次数据

```typescript
const startIndex = nodeContext.currentRunIndex * batchSize;
const endIndex = Math.min(startIndex + batchSize, nodeContext.items.length);

for (let i = startIndex; i < endIndex; i++) {
  const newItem: INodeExecutionData = {
    json: { ...nodeContext.items[i].json },
  };

  if (nodeContext.items[i].binary !== undefined) {
    newItem.binary = nodeContext.items[i].binary;
  }

  newItem.pairedItem = { item: i };
  returnData.push(newItem);
}
```

**计算逻辑**：
- `startIndex`: 当前批次起始索引 = currentRunIndex × batchSize
- `endIndex`: 当前批次结束索引 = min(startIndex + batchSize, 总数量)
- `pairedItem`: 记录item的原始索引，用于N8N追踪数据流

#### 第五步：更新状态和返回数据

```typescript
nodeContext.currentRunIndex++;
nodeContext.noItemsLeft = nodeContext.currentRunIndex >= nodeContext.maxRunIndex;

if (returnData.length === 0) {
  return null;  // 停止执行
}

if (nodeContext.noItemsLeft === true) {
  return [[], returnData];  // 从done输出
} else {
  return [returnData, []];  // 从loop输出
}
```

**返回值说明**：
- `null`: 停止分支执行
- `[returnData, []]`: 第一个输出（loop）有数据，第二个输出（done）无数据
- `[[], returnData]`: 第一个输出（loop）无数据，第二个输出（done）有数据

### 状态管理机制

使用 `nodeContext` 保存以下状态：

```typescript
nodeContext = {
  items: [],              // 所有要循环的items
  currentRunIndex: 0,     // 当前迭代索引（从0开始）
  maxRunIndex: 5,         // 总迭代次数
  noItemsLeft: false      // 是否还有剩余items
}
```

**工作流程**：
1. 首次执行：初始化nodeContext，保存所有items
2. 第2-N次执行：从nodeContext中读取items，currentRunIndex递增
3. 最后一次执行：noItemsLeft = true，从done输出

### 循环实现原理

```
执行1: 初始化，保存5个items → 输出item[0] 从loop → 回到While
执行2: currentRunIndex=1 → 输出item[1] 从loop → 回到While
执行3: currentRunIndex=2 → 输出item[2] 从loop → 回到While
执行4: currentRunIndex=3 → 输出item[3] 从loop → 回到While
执行5: currentRunIndex=4 → 输出item[4] 从loop → 回到While
执行6: currentRunIndex=5, noItemsLeft=true → 输出item[4] 从done → 结束
```

## 使用场景

### 场景1：循环处理输入items

```
数据源(5个items) → While → 处理节点 → While
                              ↑________|
```

### 场景2：循环处理数组字段

```javascript
// 输入数据
{
  "users": [
    { "id": 1, "name": "Alice" },
    { "id": 2, "name": "Bob" }
  ]
}

// While配置
Array Field Name: users  或  {{ $json.users }}

// 输出: 循环2次，每次输出1个用户对象
```

## 实现要点总结

### 1. 节点上下文（最关键）

**问题**：N8N中节点每次执行都是独立的，如何保持循环状态？

**解决**：使用 `this.getContext('node')` 获取持久化的上下文对象，在首次执行时保存所有items，后续执行从上下文读取。

### 2. 双输出实现

```typescript
outputs: ['main', 'main']  // 定义两个输出
outputNames: ['loop', 'done']  // 命名

// 返回时控制数据流向
return [loopData, doneData]  // [第一个输出, 第二个输出]
```

### 3. 数据深拷贝

**问题**：直接保存items引用会导致数据在循环中被修改

**解决**：使用对象展开运算符深拷贝
```typescript
nodeContext.items = itemsToLoop.map((item) => ({
  json: { ...item.json },  // 深拷贝json对象
  binary: item.binary,
}));
```

### 4. 支持表达式参数

**问题**：用户可能传入字段名字符串，也可能传入表达式求值后的数组

**解决**：使用类型检查
```typescript
if (Array.isArray(options.arrayField)) {
  // 表达式：{{ $json.users }}
} else if (typeof options.arrayField === 'string') {
  // 字段名："users"
}
```

### 5. 简单值包装

**问题**：数组可能包含简单值（数字、字符串）而非对象

**解决**：统一包装为对象格式
```typescript
json: typeof element === 'object' && element !== null
  ? element
  : { value: element }
```

## 构建和部署

### 构建命令

```bash
npm install
npm run build
```

### 输出文件

```
dist/
└── nodes/
    └── While/
        ├── While.node.js
        └── While.node.json
```

### 安装到N8N

1. 将整个项目复制到N8N自定义节点目录
2. 重启N8N
3. 在节点面板中找到 "While" 节点

## 测试用例

### 测试1：基本循环
```javascript
// 输入
[
  { json: { id: 1 } },
  { json: { id: 2 } },
  { json: { id: 3 } }
]

// 配置
Batch Size: 1

// 预期：循环3次
```

### 测试2：批量处理
```javascript
// 输入：5个items
// Batch Size: 2
// 预期：循环3次（2+2+1）
```

### 测试3：数组字段（字段名）
```javascript
// 输入
{ json: { items: [1, 2, 3] } }

// 配置
Array Field Name: items

// 预期：循环3次，每次输出 { value: 1 }, { value: 2 }, { value: 3 }
```

### 测试4：数组字段（表达式）
```javascript
// 输入
{ json: { users: [{ id: 1 }, { id: 2 }] } }

// 配置
Array Field Name: {{ $json.users }}

// 预期：循环2次，每次输出用户对象
```

## 关键代码片段

### 完整的execute方法框架

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][] | null> {
  // 1. 获取输入和参数
  const items = this.getInputData();
  const batchSize = this.getNodeParameter('batchSize', 0, 1) as number;
  const options = this.getNodeParameter('options', 0, {});
  const nodeContext = this.getContext('node');

  // 2. 判断是否首次运行
  const isFirstRun = nodeContext.items === undefined ||
                     nodeContext.currentRunIndex === undefined ||
                     options.reset === true;

  // 3. 初始化（首次运行）
  if (isFirstRun) {
    nodeContext.currentRunIndex = 0;
    // 处理arrayField参数，获取itemsToLoop
    // 保存到nodeContext.items
    nodeContext.maxRunIndex = Math.ceil(itemsToLoop.length / batchSize);
  }

  // 4. 提取当前批次数据
  const startIndex = nodeContext.currentRunIndex * batchSize;
  const endIndex = Math.min(startIndex + batchSize, nodeContext.items.length);
  // 构建returnData

  // 5. 更新状态
  nodeContext.currentRunIndex++;
  nodeContext.noItemsLeft = nodeContext.currentRunIndex >= nodeContext.maxRunIndex;

  // 6. 返回数据
  if (returnData.length === 0) return null;
  if (nodeContext.noItemsLeft) {
    return [[], returnData];  // done输出
  } else {
    return [returnData, []];  // loop输出
  }
}
```

## 常见问题和解决方案

### Q1: 为什么只处理第一个item？
**A**: 没有将loop输出连回While节点输入，必须形成循环

### Q2: 如何重置循环状态？
**A**: 设置 Options → Reset 为 true

### Q3: 支持嵌套循环吗？
**A**: 支持，可以在While内部再嵌套另一个While节点

### Q4: 如何处理大数组避免内存问题？
**A**: 设置合适的Batch Size，分批处理

## 给AI的实现指导

如果你是AI，需要实现类似的While循环节点，请遵循以下步骤：

1. **创建节点类**，实现 `INodeType` 接口
2. **定义双输出**：`outputs: ['main', 'main']`
3. **在execute方法中**：
   - 使用 `this.getContext('node')` 保存循环状态
   - 首次运行时，将所有items保存到context
   - 后续运行时，从context读取并递增索引
   - 根据是否还有剩余数据，选择从loop或done输出返回
4. **关键：深拷贝数据**，避免引用问题
5. **关键：正确设置pairedItem**，保持N8N数据追踪

## 参考资料

- N8N官方文档：https://docs.n8n.io/
- N8N节点开发：https://docs.n8n.io/integrations/creating-nodes/
- Loop Over Items节点：https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.splitinbatches/
