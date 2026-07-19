/**
 * Camera - 摄像机系统
 * 负责视角跟随、缩放、平移
 */
export class Camera {
  constructor() {
    // 摄像机位置（世界坐标）
    this.x = 0;
    this.y = 0;
    
    // 目标位置（用于平滑跟随）
    this.targetX = 0;
    this.targetY = 0;
    
    // 视口尺寸
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    // 缩放
    this.zoom = 1;
    this.minZoom = 0.5;
    this.maxZoom = 2;
    this.zoomSpeed = 0.1;
    
    // 跟随参数
    this.followSpeed = 5; // 跟随速度
    this.followOffset = 0; // 跟随偏移
    
    // 抖动效果
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.shakeTimer = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    
    // 窗口大小变化监听
    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
  }
  
  /**
   * 初始化摄像机
   */
  init() {
    this.handleResize();
    console.log('Camera initialized');
  }
  
  /**
   * 处理窗口大小变化
   */
  handleResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
  }
  
  /**
   * 更新摄像机状态
   * @param {number} deltaTime - 帧间隔时间
   */
  update(deltaTime) {
    // 平滑跟随目标
    const lerpFactor = 1 - Math.exp(-this.followSpeed * deltaTime);
    this.x += (this.targetX - this.x) * lerpFactor;
    this.y += (this.targetY - this.y) * lerpFactor;
    
    // 更新抖动效果
    if (this.shakeTimer > 0) {
      this.shakeTimer -= deltaTime;
      
      const progress = this.shakeTimer / this.shakeDuration;
      const intensity = this.shakeIntensity * progress;
      
      this.shakeOffsetX = (Math.random() * 2 - 1) * intensity;
      this.shakeOffsetY = (Math.random() * 2 - 1) * intensity;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }
  }
  
  /**
   * 跟随目标
   * @param {{ x: number, y: number }} target - 跟随目标
   */
  follow(target) {
    this.targetX = target.x;
    this.targetY = target.y;
  }
  
  /**
   * 立即跳转到目标位置
   * @param {{ x: number, y: number }} target - 目标位置
   */
  jumpTo(target) {
    this.x = target.x;
    this.y = target.y;
    this.targetX = target.x;
    this.targetY = target.y;
  }
  
  /**
   * 缩放
   * @param {number} delta - 缩放增量
   */
  zoomBy(delta) {
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom + delta * this.zoomSpeed));
  }
  
  /**
   * 设置缩放
   * @param {number} zoom - 目标缩放值
   */
  setZoom(zoom) {
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, zoom));
  }
  
  /**
   * 触发摄像机抖动
   * @param {number} intensity - 抖动强度
   * @param {number} duration - 持续时间（秒）
   */
  shake(intensity = 10, duration = 0.2) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  }
  
  /**
   * 应用摄像机变换到Canvas
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  applyTransform(ctx) {
    ctx.save();
    
    // 移动到屏幕中心
    ctx.translate(this.width / 2, this.height / 2);
    
    // 应用缩放
    ctx.scale(this.zoom, this.zoom);
    
    // 应用抖动
    ctx.translate(this.shakeOffsetX, this.shakeOffsetY);
    
    // 应用摄像机平移（负值，因为要反向移动世界）
    ctx.translate(-this.x, -this.y);
  }
  
  /**
   * 恢复Canvas变换
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  restoreTransform(ctx) {
    ctx.restore();
  }
  
  /**
   * 屏幕坐标转世界坐标
   * @param {number} screenX - 屏幕X坐标
   * @param {number} screenY - 屏幕Y坐标
   * @returns {{ x: number, y: number }}
   */
  screenToWorld(screenX, screenY) {
    return {
      x: (screenX - this.width / 2) / this.zoom + this.x,
      y: (screenY - this.height / 2) / this.zoom + this.y
    };
  }
  
  /**
   * 世界坐标转屏幕坐标
   * @param {number} worldX - 世界X坐标
   * @param {number} worldY - 世界Y坐标
   * @returns {{ x: number, y: number }}
   */
  worldToScreen(worldX, worldY) {
    return {
      x: (worldX - this.x) * this.zoom + this.width / 2,
      y: (worldY - this.y) * this.zoom + this.height / 2
    };
  }
  
  /**
   * 检查世界坐标是否在视口内
   * @param {number} worldX - 世界X坐标
   * @param {number} worldY - 世界Y坐标
   * @param {number} margin - 边距
   * @returns {boolean}
   */
  isInView(worldX, worldY, margin = 100) {
    const screen = this.worldToScreen(worldX, worldY);
    return (
      screen.x >= -margin &&
      screen.x <= this.width + margin &&
      screen.y >= -margin &&
      screen.y <= this.height + margin
    );
  }
  
  /**
   * 获取视口边界（世界坐标）
   * @returns {{ left: number, right: number, top: number, bottom: number }}
   */
  getViewBounds() {
    const halfWidth = (this.width / 2) / this.zoom;
    const halfHeight = (this.height / 2) / this.zoom;
    
    return {
      left: this.x - halfWidth,
      right: this.x + halfWidth,
      top: this.y - halfHeight,
      bottom: this.y + halfHeight
    };
  }
}
