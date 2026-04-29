# 慧植本草 - AI赋能道地药材智慧大屏

## 项目简介

慧植本草是一款面向中药材种植基地的智慧农业大数据可视化平台，专注于道地药材（以三七为例）的种植监测与智能管理。系统集成"天-空-地"多维感知技术，通过实时数据采集、AI智能分析与数字孪生可视化，为农户和农技专家提供科学的种植决策支持。

## 技术栈

### 前端框架
- **Vue 3** - 渐进式JavaScript框架，使用 Composition API
- **Vite 5** - 新一代前端构建工具
- **Tailwind CSS 3** - 原子化CSS框架

### 数据可视化
- **ECharts 5** - 百度开源的数据可视化图表库

### 图标组件
- **Lucide Vue Next** - 简洁一致的图标库

### AI能力
- **Google Gemini** - 大语言模型，用于农情简报生成与预警分析

## 项目结构

```
huizhi-bencao/
├── dist/                      # 生产构建输出目录
├── src/
│   ├── components/            # Vue组件目录
│   │   ├── SoilBarChart.vue      # 土壤营养堆叠柱状图
│   │   ├── SpectrumChart.vue     # 声谱图（频谱分析）
│   │   └── TranspirationChart.vue # 植物蒸腾速率折线图
│   ├── App.vue                # 主应用组件（核心业务逻辑）
│   ├── main.js                # Vue应用入口
│   └── style.css              # 全局样式与动画定义
├── index.html                 # HTML入口文件
├── package.json               # 项目依赖配置
├── vite.config.js             # Vite构建配置
├── tailwind.config.js         # Tailwind CSS配置
└── postcss.config.js          # PostCSS配置
```

## 核心功能模块

### 1. 微气象站感知【天】
实时监测环境参数：
- 环境温度（°C）
- 空气湿度（%）
- 光照强度（Lux）
- 风速（m/s）

### 2. 无人机遥感【空】
- NDVI植被指数监测
- 叶绿素含量评估
- 实时扫描动画效果

### 3. 土壤与植物生理【地】
- **土壤营养柱状图**：展示A/B/C/D四个区域的氮(N)、磷(P)、钾(K)含量及pH值
- **蒸腾速率折线图**：实时监测植物茎流速率

### 4. 数字孪生全景监测区
- 3D透视视角的16地块网格展示（A1-D4）
- 鼠标悬停显示地块详情（预测皂苷含量、土壤水分、推荐采收期）
- 预警地块特殊高亮动画
- 无人机飞行路径动画

### 5. 视听融合预警系统
- **Mel频谱图**：实时声学监测流
- **预警事件列表**：根结线虫等病虫害声学识别
- **AI策略分析**：点击预警可调用Gemini大模型生成应对建议

### 6. AI决策与干预流
- 自动推送农事决策建议
- 执行状态时间线展示

### 7. AI农情简报生成
- 汇总天、空、地感知数据
- 调用Gemini 2.5 Flash生成全局农情简报

## 关键组件说明

### SoilBarChart.vue
堆叠柱状图组件，用于展示四个地块的土壤营养成分。接受`data`属性，格式为：
```javascript
[
  { name: 'A区', N: 45, P: 30, K: 60, pH: 6.2 },
  // ...
]
```

### TranspirationChart.vue
平滑折线图组件，展示植物蒸腾速率实时变化。接受`data`属性，格式为：
```javascript
[
  { time: '0m', rate: 17.5 },
  // ...
]
```

### SpectrumChart.vue
双线面积图组件，展示实时频谱数据。接受`data`属性，格式为：
```javascript
[
  { time: 0, freq1: 45, freq2: 25, freq3: 80 },
  // ...
]
```

## 样式与动画

### 自定义CSS类
- `.glass-panel` - 玻璃态面板效果
- `.custom-scrollbar` - 自定义滚动条样式

### 动画效果
- `animate-scan` - 扫描线动画
- `drone-path-3d` - 无人机路径动画
- `animate-fade-in-up` - 上浮进入动画
- `animate-fade-in-right` - 右侧滑入动画

## 环境变量配置

AI功能需要配置Google Gemini API密钥。在`src/App.vue`中修改：
```javascript
const apiKey = "";  // 填入您的API密钥
```

## 安装与运行

```bash
# 安装依赖
npm install

# 开发环境启动
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

## 业务逻辑亮点

1. **实时数据模拟**：通过定时器模拟传感器数据更新
   - 波形数据：200ms更新
   - 蒸腾数据：2s更新
   - 预警检测：8s间隔随机触发

2. **智能预警机制**：基于声学分析识别病虫害，自动生成AI应对策略

3. **3D交互体验**：CSS 3D Transform实现地块透视效果，悬停地块自动浮起

## 浏览器兼容性

建议使用现代浏览器（Chrome、Firefox、Edge、Safari）以获得最佳视觉效果。

## 许可证

本项目仅供学习交流使用。
