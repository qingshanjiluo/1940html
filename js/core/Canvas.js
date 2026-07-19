/**
 * Canvas - 渲染器
 * 封装Canvas 2D API，提供便捷的绘图方法
 */
export class Canvas {
  /**
   * @param {string} canvasId - Canvas元素ID
   */
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    
    // 尺寸
    this.width = 0;
    this.height = 0;
    
    // 纹理缓存
    this.textureCache = new Map();
    this.loadingTextures = new Map();
    
    // 初始化
    this.resize();
    this.setupScaling();
    
    // 监听窗口大小变化
    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
  }
  
  /**
   * 设置高DPI支持
   */
  setupScaling() {
    const dpr = window.devicePixelRatio || 1;
    this.scaleRatio = dpr;
  }
  
  /**
   * 处理窗口大小变化
   */
  handleResize() {
    this.resize();
  }
  
  /**
   * 调整Canvas大小
   */
  resize() {
    const dpr = window.devicePixelRatio || 1;
    
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    // 设置实际像素大小
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    
    // 设置CSS显示大小
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    
    // 缩放上下文以支持高DPI
    this.ctx.scale(dpr, dpr);
  }
  
  /**
   * 清空画布
   * @param {string} color - 背景颜色
   */
  clear(color = '#1a1a1a') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
  
  /**
   * 应用摄像机变换
   * @param {Camera} camera - 摄像机对象
   */
  applyTransform(camera) {
    camera.applyTransform(this.ctx);
  }
  
  /**
   * 恢复Canvas变换
   * @param {Camera} camera - 摄像机对象
   */
  restoreTransform(camera) {
    camera.restoreTransform(this.ctx);
  }
  
  // ===== 绘图方法 =====
  
  /**
   * 绘制图片
   * @param {HTMLImageElement} image - 图片对象
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} width - 宽度
   * @param {number} height - 高度
   * @param {number} rotation - 旋转角度（弧度）
   */
  drawImage(image, x, y, width, height, rotation = 0) {
    if (!image || !image.complete) return;
    
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(rotation);
    this.ctx.drawImage(image, -width / 2, -height / 2, width, height);
    this.ctx.restore();
  }
  
  /**
   * 绘制矩形
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} width - 宽度
   * @param {number} height - 高度
   * @param {string} color - 颜色
   * @param {boolean} stroke - 是否只描边
   */
  drawRect(x, y, width, height, color, stroke = false) {
    if (stroke) {
      this.ctx.strokeStyle = color;
      this.ctx.strokeRect(x, y, width, height);
    } else {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(x, y, width, height);
    }
  }
  
  /**
   * 绘制圆形
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} radius - 半径
   * @param {string} color - 颜色
   * @param {boolean} stroke - 是否只描边
   */
  drawCircle(x, y, radius, color, stroke = false) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    
    if (stroke) {
      this.ctx.strokeStyle = color;
      this.ctx.stroke();
    } else {
      this.ctx.fillStyle = color;
      this.ctx.fill();
    }
  }
  
  /**
   * 绘制线段
   * @param {number} x1 - 起点X
   * @param {number} y1 - 起点Y
   * @param {number} x2 - 终点X
   * @param {number} y2 - 终点Y
   * @param {string} color - 颜色
   * @param {number} width - 线宽
   */
  drawLine(x1, y1, x2, y2, color, width = 1) {
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.stroke();
  }
  
  /**
   * 绘制多边形
   * @param {Array<{x: number, y: number}>} points - 顶点数组
   * @param {string} color - 颜色
   * @param {boolean} stroke - 是否只描边
   */
  drawPolygon(points, color, stroke = false) {
    if (points.length < 2) return;
    
    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
      this.ctx.lineTo(points[i].x, points[i].y);
    }
    
    this.ctx.closePath();
    
    if (stroke) {
      this.ctx.strokeStyle = color;
      this.ctx.stroke();
    } else {
      this.ctx.fillStyle = color;
      this.ctx.fill();
    }
  }
  
  /**
   * 绘制文本
   * @param {string} text - 文本内容
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {Object} options - 选项
   */
  drawText(text, x, y, options = {}) {
    const {
      font = '16px Arial',
      color = '#ffffff',
      align = 'left',
      baseline = 'top',
      stroke = false,
      strokeColor = '#000000',
      strokeWidth = 2
    } = options;
    
    this.ctx.font = font;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = baseline;
    
    if (stroke) {
      this.ctx.strokeStyle = strokeColor;
      this.ctx.lineWidth = strokeWidth;
      this.ctx.strokeText(text, x, y);
    }
    
    this.ctx.fillStyle = color;
    this.ctx.fillText(text, x, y);
  }
  
  /**
   * 绘制进度条
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} width - 宽度
   * @param {number} height - 高度
   * @param {number} progress - 进度 (0-1)
   * @param {string} bgColor - 背景颜色
   * @param {string} fillColor - 填充颜色
   */
  drawProgressBar(x, y, width, height, progress, bgColor = '#333', fillColor = '#4CAF50') {
    // 背景
    this.ctx.fillStyle = bgColor;
    this.ctx.fillRect(x, y, width, height);
    
    // 填充
    this.ctx.fillStyle = fillColor;
    this.ctx.fillRect(x, y, width * Math.max(0, Math.min(1, progress)), height);
    
    // 边框
    this.ctx.strokeStyle = '#555';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, width, height);
  }
  
  /**
   * 绘制坦克
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} rotation - 车体旋转
   * @param {number} turretRotation - 炮塔旋转
   * @param {string} color - 坦克颜色
   * @param {number} scale - 缩放
   */
  drawTank(x, y, rotation, turretRotation, color = '#556B2F', scale = 1) {
    this.ctx.save();
    this.ctx.translate(x, y);
    
    // 车体
    this.ctx.save();
    this.ctx.rotate(rotation);
    
    // 履带
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(-22 * scale, -14 * scale, 44 * scale, 6 * scale);
    this.ctx.fillRect(-22 * scale, 8 * scale, 44 * scale, 6 * scale);
    
    // 车体
    this.ctx.fillStyle = color;
    this.ctx.fillRect(-20 * scale, -10 * scale, 40 * scale, 20 * scale);
    
    // 车体细节
    this.ctx.fillStyle = this.darkenColor(color, 0.2);
    this.ctx.fillRect(-18 * scale, -8 * scale, 36 * scale, 16 * scale);
    
    this.ctx.restore();
    
    // 炮塔
    this.ctx.save();
    this.ctx.rotate(turretRotation);
    
    // 炮塔底座
    this.ctx.fillStyle = this.darkenColor(color, 0.1);
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 12 * scale, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 炮塔
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 10 * scale, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 炮管
    this.ctx.fillStyle = '#444';
    this.ctx.fillRect(0, -2 * scale, 28 * scale, 4 * scale);
    
    // 炮口
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(26 * scale, -3 * scale, 4 * scale, 6 * scale);
    
    this.ctx.restore();
    
    this.ctx.restore();
  }
  
  /**
   * 颜色变暗
   * @param {string} color - 原始颜色
   * @param {number} amount - 变暗程度 (0-1)
   * @returns {string}
   */
  darkenColor(color, amount) {
    const hex = color.replace('#', '');
    const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - amount));
    const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - amount));
    const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - amount));
    return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
  }
  
  // ===== 纹理管理 =====
  
  /**
   * 加载纹理
   * @param {string} path - 纹理路径
   * @returns {Promise<HTMLImageElement>}
   */
  async loadTexture(path) {
    // 已缓存
    if (this.textureCache.has(path)) {
      return this.textureCache.get(path);
    }
    
    // 正在加载
    if (this.loadingTextures.has(path)) {
      return this.loadingTextures.get(path);
    }
    
    // 开始加载
    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.textureCache.set(path, img);
        this.loadingTextures.delete(path);
        resolve(img);
      };
      img.onerror = () => {
        this.loadingTextures.delete(path);
        reject(new Error(`Failed to load texture: ${path}`));
      };
      img.src = path;
    });
    
    this.loadingTextures.set(path, promise);
    return promise;
  }
  
  /**
   * 批量加载纹理
   * @param {Array<{name: string, path: string}>} textures - 纹理列表
   * @param {Function} onProgress - 进度回调
   * @returns {Promise<Map<string, HTMLImageElement>>}
   */
  async loadTextures(textures, onProgress) {
    const loaded = new Map();
    let loadedCount = 0;
    
    for (const texture of textures) {
      try {
        const img = await this.loadTexture(texture.path);
        loaded.set(texture.name, img);
      } catch (error) {
        console.warn(`Failed to load texture ${texture.name}:`, error);
      }
      
      loadedCount++;
      if (onProgress) {
        onProgress(loadedCount / textures.length);
      }
    }
    
    return loaded;
  }
  
  /**
   * 获取已缓存的纹理
   * @param {string} path - 纹理路径
   * @returns {HTMLImageElement|null}
   */
  getTexture(path) {
    return this.textureCache.get(path) || null;
  }
  
  /**
   * 清除纹理缓存
   */
  clearTextureCache() {
    this.textureCache.clear();
    this.loadingTextures.clear();
  }
}
