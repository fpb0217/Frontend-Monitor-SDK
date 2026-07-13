# Frontend Monitor SDK

面向 React / Vue 应用的前端监控 SDK，基于事件总线架构，支持错误、性能、行为采集与统一上报。

## 已完成功能

### 错误监控
- 全局 JS 错误、未处理的 Promise 拒绝、资源加载失败
- React `ErrorBoundary`、Vue 2 / Vue 3 错误捕获
- 手动上报错误，自动附带用户行为面包屑

### 性能监控
- Web Vitals（LCP、FID、CLS 等）
- 资源加载耗时、长任务（Long Task）、内存占用

### 用户行为
- 点击、路由变化、XHR / Fetch 请求
- 面包屑记录（可手动添加 / 清空）

### 数据上报
- 批量队列上报，支持重试与页面卸载时 flush
- 可配置采样率、上报地址与批次参数

### 框架集成
- React：`ErrorBoundary`、`wrapReactApp`、`setReact`
- Vue：`useVue` 插件，自动识别 Vue 2 / 3

### 高级能力
- **会话录屏**：基于 rrweb，环形缓冲 + 错误前后片段截取上报
- **白屏检测**：首屏及 SPA 路由切换后的 DOM 采样检测
- **Source Map 解析**：堆栈还原至源码位置（支持客户端 / 服务端）