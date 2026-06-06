## 1. 架构设计

```mermaid
graph TD
    A["用户层（浏览器）"] --> B["Vue 3 应用层"]
    B --> C["全局状态管理 (composables)"]
    C --> C1["useLayout 布局状态"]
    C --> C2["useHistory 历史记录"]
    C --> C3["useSearch 搜索过滤"]
    B --> D["组件层"]
    D --> D1["ToolContainer 工具卡片容器"]
    D --> D2["ToolCard 通用卡片外壳"]
    D --> D3["SearchBar 搜索栏"]
    D --> D4["ToolManager 工具栏"]
    D --> D5["tools/* 各工具组件"]
    B --> E["数据持久化层"]
    E --> E1["localStorage (布局/历史)"]
    B --> F["工具注册中心 (Plugin System)"]
    F --> F1["JSON Formatter"]
    F --> F2["Base64 Codec"]
    F --> F3["URL Codec"]
    F --> F4["Color Converter"]
    F --> F5["Timestamp Converter"]
```

## 2. 技术描述

- **前端框架**：Vue 3 (Composition API) + `<script setup>`
- **构建工具**：Vite 5
- **语言**：JavaScript (ES6+)
- **样式方案**：原生 CSS3 + CSS Variables + 少量 @keyframes 动画（不引入 Tailwind，保持轻量）
- **拖拽库**：vuedraggable (vue.draggable.next，基于 SortableJS)
- **图标**：内联 SVG 图标组件，无需额外图标库
- **数据存储**：浏览器 localStorage（纯前端，无后端）
- **代码规范**：ESLint + Prettier（默认 Vite 规则）

## 3. 目录结构

```
jq-225-1/
├── index.html
├── package.json
├── vite.config.js
├── .trae/documents/
│   ├── PRD.md
│   └── Technical-Architecture.md
└── src/
    ├── main.js
    ├── App.vue
    ├── style.css
    ├── composables/
    │   ├── useLayout.js        # 布局、拖拽顺序、显隐
    │   ├── useHistory.js       # 每个工具的历史记录 CRUD
    │   └── useClipboard.js     # 复制到剪贴板封装
    ├── components/
    │   ├── SearchBar.vue       # 搜索过滤组件
    │   ├── ToolManager.vue     # 工具栏（重置布局等）
    │   ├── ToolCard.vue        # 通用卡片外壳（拖拽、折叠、隐藏）
    │   ├── ToolContainer.vue   # 卡片容器（vuedraggable + Grid）
    │   └── HistoryPanel.vue    # 历史记录下拉面板
    ├── tools/
    │   ├── index.js            # 工具注册中心
    │   ├── JsonFormatter.vue   # JSON 格式化/压缩/校验
    │   ├── Base64Codec.vue     # Base64 编码/解码
    │   ├── UrlCodec.vue        # URL 编码/解码
    │   ├── ColorConverter.vue  # HEX/RGB/HSL 互转
    │   └── TimestampConverter.vue # 时间戳转换
    └── utils/
        ├── storage.js          # localStorage 封装
        └── constants.js        # 默认配置、常量
```

## 4. 工具组件统一接口（约定）

每个工具组件（如 `JsonFormatter.vue`）需暴露：

```js
// props（由 ToolCard 传入）
defineProps({
  input: String,       // 当前输入值
  history: Array,      // 历史记录 [{ id, input, output, timestamp }]
})

// emits
defineEmits({
  'update:input': [String],     // 输入变化，通知父级保存历史
  'convert': [Object],          // 转换完成，传出 { input, output }
  'copy': [String],             // 复制结果（可由 ToolCard 统一处理）
})
```

工具注册中心 `src/tools/index.js` 导出：

```js
export const tools = [
  {
    id: 'json-formatter',
    name: 'JSON 格式化',
    description: '格式化、压缩、校验 JSON 数据',
    icon: '{ }',
    component: () => import('./JsonFormatter.vue'),
    defaultVisible: true,
  },
  // ...
]
```

## 5. 核心数据模型

### 5.1 布局状态（localStorage key: `devtools_layout`）

```js
{
  order: ['json-formatter', 'base64-codec', 'url-codec', ...], // 卡片顺序
  hidden: [],          // 已隐藏的工具 id 数组
  collapsed: [],       // 已折叠的工具 id 数组
  version: 1,
}
```

### 5.2 历史记录（localStorage key: `devtools_history_{toolId}`）

```js
// 每个工具独立存储，最多保留 20 条
[
  {
    id: 'uuid-string',
    input: '原始输入字符串',
    output: '转换结果字符串',
    timestamp: 1717670400000,
  },
  // ...
]
```

## 6. 关键实现要点

1. **拖拽排序**：ToolContainer 使用 vuedraggable 包裹 Grid，`animation: 200`，`ghost-class` 自定义占位样式，`onEnd` 触发 useLayout 保存新顺序。
2. **实时转换**：各工具内部用 `watch(input)` 或 `computed` 实现输入即转换；JSON 等重型转换加 200ms debounce。
3. **历史记录**：每次 emit('convert') 时由 useHistory 写入 localStorage，超过上限自动淘汰最旧。
4. **搜索过滤**：SearchBar v-model 搜索词 → useSearch 匹配 tools.name / tools.description → ToolContainer 过滤渲染。
5. **可访问性**：所有按钮加 aria-label，键盘 Tab 可导航，Enter/Space 触发按钮。
