# 《1940》HTML版 - 坦克对战游戏体验版

<p align="center">
  <img src="docs/logo.png" alt="1940 Logo" width="200">
</p>

<p align="center">
  <strong>一款以二战为背景的硬核俯视角坦克对战游戏</strong>
</p>

<p align="center">
  <a href="https://1940-html.pages.dev">🎮 立即体验</a> •
  <a href="docs/项目规划.md">📋 项目规划</a> •
  <a href="docs/美术规范.md">🎨 美术规范</a> •
  <a href="docs/游戏机制.md">⚙️ 游戏机制</a> •
  <a href="docs/技术架构.md">🏗️ 技术架构</a> •
  <a href="docs/部署指南.md">🚀 部署指南</a> •
  <a href="DEPLOY.md">📦 Cloudflare部署</a> •
  <a href="docs/差距分析.md">📊 差距分析</a>
</p>

---

## 🎮 游戏特色

### 核心玩法
- **模块化损伤系统**：无血量条，每一发炮弹都影响坦克的真实部件
- **真实弹道模拟**：入射角、装甲厚度、弹药类型共同决定跳弹或击穿
- **多种弹药类型**：AP、APCR、APFSDS、HE、HEAT，各有优劣
- **载具科技树**：同盟国 vs 轴心国，60+款真实二战载具
- **程序化地图生成**：每局游戏地图独一无二

### 美术风格
- **视角**：严格正俯视（90度垂直向下）
- **画风**：手绘写实，军事哑光色调
- **特效**：手绘扁平风格，与整体画风统一

---

## 🚀 快速开始

### 在线体验
直接访问：[https://1940-html.pages.dev](https://1940-html.pages.dev)

### 本地开发

#### 环境要求
- Node.js v18+
- npm 或 yarn

#### 安装步骤
```bash
# 克隆仓库
git clone https://github.com/qingshanjiluo/1940html.git
cd 1940html

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

浏览器自动打开 `http://localhost:3000`

---

## 📁 项目结构

```
html版/
├── index.html          # 入口页面
├── package.json        # 项目配置
├── vite.config.js      # Vite配置
│
├── css/                # 样式文件
│   ├── main.css
│   ├── game.css
│   └── ui.css
│
├── js/                 # JavaScript源码
│   ├── main.js         # 入口文件
│   ├── core/           # 核心引擎
│   ├── entities/       # 游戏实体
│   ├── systems/        # 游戏系统
│   ├── data/           # 数据配置
│   ├── ui/             # UI组件
│   └── utils/          # 工具函数
│
├── assets/             # 静态资源
│   ├── textures/       # 纹理资源
│   ├── audio/          # 音频资源
│   └── data/           # JSON数据
│
├── docs/               # 项目文档
│   ├── 项目规划.md
│   ├── 美术规范.md
│   ├── 游戏机制.md
│   ├── 技术架构.md
│   └── 部署指南.md
│
└── dist/               # 构建输出
```

---

## 🛠️ 开发指南

### 开发命令
```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview

# 部署到Cloudflare Pages（需要Wrangler CLI）
npm run deploy
```

### 代码规范
- 使用ES6+语法
- 使用JSDoc注释
- 遵循命名规范（camelCase变量，PascalCase类）

### Git提交规范
```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建/工具链更新
```

---

## 📚 文档索引

| 文档 | 说明 |
|------|------|
| [项目规划](docs/项目规划.md) | 项目目标、功能规划、时间表 |
| [美术规范](docs/美术规范.md) | 美术风格、色彩体系、UI规范 |
| [游戏机制](docs/游戏机制.md) | 战斗系统、模块损伤、科技树 |
| [技术架构](docs/技术架构.md) | 架构设计、核心模块、性能优化 |
| [部署指南](docs/部署指南.md) | Cloudflare部署、监控、安全 |
| [Cloudflare部署](DEPLOY.md) | 详细Cloudflare Pages部署步骤 |
| [差距分析](docs/差距分析.md) | 当前实现与完整需求对比 |

---

## 🎯 开发路线图

### Phase 1: 核心引擎 ✅
- [x] Canvas渲染引擎
- [x] 游戏循环
- [x] 摄像机系统
- [x] 输入系统

### Phase 2: 战斗系统 ✅
- [x] 炮弹物理系统
- [x] 跳弹计算
- [x] 模块化损伤
- [x] 弹药系统

### Phase 3: 游戏内容 ✅
- [x] 科技树系统
- [x] 地图生成
- [x] AI系统
- [x] 建筑系统

### Phase 4: UI与社交 ✅
- [x] 主菜单
- [x] 车库界面
- [x] HUD界面
- [ ] 排行榜

### Phase 5: 部署优化 ✅
- [x] 代码优化
- [x] Cloudflare部署
- [ ] 性能监控

---

## 🤝 参与贡献

欢迎提交Issue和Pull Request！

1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

---

## 📄 许可证

本项目仅用于学习和个人项目，素材版权归项目所有。

---

## 📧 联系方式

- 项目主页：[https://github.com/qingshanjiluo/1940html](https://github.com/qingshanjiluo/1940html)
- 问题反馈：[GitHub Issues](https://github.com/qingshanjiluo/1940html/issues)
- 在线体验：[https://1940-html.pages.dev](https://1940-html.pages.dev)

---

<p align="center">
  <strong>钢铁与硝烟的年代，等你来战！</strong>
</p>

---

## 📦 部署状态

- **GitHub仓库**: [https://github.com/qingshanjiluo/1940html](https://github.com/qingshanjiluo/1940html)
- **在线体验**: [https://1940-html.pages.dev](https://1940-html.pages.dev)
- **部署平台**: Cloudflare Pages
- **构建命令**: `npm run build`
- **输出目录**: `dist`

### 部署说明
1. **GitHub集成部署**（推荐）：
   - 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - 创建Pages项目，连接GitHub仓库 `qingshanjiluo/1940html`
   - 配置构建设置：Build command = `npm run build`，Output directory = `dist`

2. **直接上传部署**：
   - 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - 创建Pages项目，选择"Upload assets"
   - 上传 `dist/` 目录下的所有文件

详细部署步骤请参考：[DEPLOY.md](DEPLOY.md)
</p>
