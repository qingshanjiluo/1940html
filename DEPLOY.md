# 1940 HTML版 Cloudflare Pages 部署指南

## 🚀 快速部署步骤

### 方式一：通过GitHub仓库连接（推荐）

#### 1. 登录Cloudflare Dashboard
访问 [https://dash.cloudflare.com/](https://dash.cloudflare.com/)

#### 2. 创建Pages项目
1. 左侧菜单选择 **Workers & Pages**
2. 点击 **Create application**
3. 选择 **Pages** 标签
4. 点击 **Connect to Git**

#### 3. 连接GitHub仓库
1. 选择 **GitHub**
2. 授权Cloudflare访问你的GitHub账户
3. 选择仓库：`qingshanjiluo/1940html`
4. 点击 **Begin setup**

#### 4. 配置构建设置
- **Production branch**: `main`
- **Framework preset**: `Vite`
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Root directory**: `/`（留空，因为package.json在仓库根目录）

#### 5. 环境变量（可选）
如果需要，可以添加环境变量：
- `NODE_VERSION`: `18`

#### 6. 部署
1. 点击 **Save and Deploy**
2. 等待构建完成（通常1-2分钟）
3. 部署成功后会获得一个 `*.pages.dev` 域名

---

### 方式二：直接上传dist文件夹

#### 1. 登录Cloudflare Dashboard
访问 [https://dash.cloudflare.com/](https://dash.cloudflare.com/)

#### 2. 创建Pages项目
1. 左侧菜单选择 **Workers & Pages**
2. 点击 **Create application**
3. 选择 **Pages** 标签
4. 选择 **Upload assets**

#### 3. 项目设置
1. 项目名称：`1940-html`（或自定义名称）
2. 点击 **Create project**

#### 4. 上传文件
1. 将 `html版/dist/` 目录下的所有文件拖拽到上传区域
2. 或者点击 **Select folder** 选择 `dist` 目录
3. 点击 **Save and Deploy**

#### 5. 获取访问链接
部署完成后会获得一个 `*.pages.dev` 域名

---

## 🔧 自定义域名配置

### 添加自定义域名
1. 在Pages项目设置中选择 **Custom domains**
2. 点击 **Set up a custom domain**
3. 输入你的域名（如：`1940.yourdomain.com`）
4. 按照提示配置DNS记录

### DNS配置示例
如果使用Cloudflare DNS：
- **类型**: CNAME
- **名称**: `1940`（或@）
- **目标**: `1940-html.pages.dev`
- **代理状态**: 已代理（橙色云朵）

---

## 📋 部署检查清单

- [ ] GitHub仓库已推送到 `https://github.com/qingshanjiluo/1940html`
- [ ] `package.json` 中的 `build` 脚本正常工作
- [ ] `vite.config.js` 配置正确
- [ ] `dist/` 目录已生成所有必要文件
- [ ] Cloudflare账户已登录
- [ ] Pages项目已创建
- [ ] 构建设置已配置（如果使用GitHub集成）

---

## 🛠️ 常见问题解决

### 1. 构建失败
**问题**: `npm run build` 失败
**解决**: 
```bash
cd html版
npm install
npm run build
```

### 2. 资源加载404
**问题**: CSS/JS文件加载失败
**解决**: 
- 检查 `vite.config.js` 中的 `base` 配置
- 确保使用相对路径或正确的基础路径

### 3. 路由问题
**问题**: 页面刷新后404
**解决**: 
- 添加 `_redirects` 文件到 `public/` 目录
- 内容: `/* /index.html 200`

### 4. 性能优化
**建议**:
- 启用Cloudflare的自动压缩
- 配置缓存策略（已包含在 `_headers` 文件中）
- 使用Cloudflare的图片优化功能

---

## 📊 监控和日志

### 查看部署日志
1. 在Pages项目中选择 **Deployments** 标签
2. 点击具体的部署查看构建日志
3. 检查是否有错误或警告

### 性能监控
- 使用Cloudflare Analytics查看访问量
- 监控Core Web Vitals指标
- 检查错误率和响应时间

---

## 🔄 更新部署

### 自动部署（GitHub集成）
1. 推送代码到GitHub的 `main` 分支
2. Cloudflare会自动触发构建和部署
3. 查看部署状态：Pages项目 → Deployments

### 手动部署
1. 本地构建：
   ```bash
   cd html版
   npm run build
   ```
2. 上传新的dist文件到Cloudflare Pages

---

## 📝 环境变量配置

如果需要配置环境变量（如API地址、密钥等）：

1. 在Pages项目设置中选择 **Environment variables**
2. 添加变量：
   - `VITE_API_URL`: `https://api.example.com`
   - `VITE_GAME_VERSION`: `1.0.0`
3. 在代码中使用：`import.meta.env.VITE_API_URL`

---

## 🎯 部署后验证

### 功能检查
- [ ] 主菜单正常显示
- [ ] 游戏可以正常启动
- [ ] 坦克控制响应正常
- [ ] 音效可以播放
- [ ] HUD显示正确
- [ ] 暂停/继续功能正常
- [ ] 死亡/重生机制正常

### 性能检查
- [ ] 首屏加载时间 < 3秒
- [ ] 游戏运行帧率稳定在60fps
- [ ] 内存使用合理

### 兼容性检查
- [ ] Chrome浏览器正常
- [ ] Firefox浏览器正常
- [ ] Safari浏览器正常
- [ ] 移动端浏览器正常（如果需要）

---

## 🔗 相关链接

- Cloudflare Pages文档：https://developers.cloudflare.com/pages/
- Vite部署指南：https://vitejs.dev/guide/build.html
- GitHub仓库：https://github.com/qingshanjiluo/1940html

---

**部署完成后，记得更新README.md中的访问链接！**