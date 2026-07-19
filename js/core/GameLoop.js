/**
 * GameLoop - 游戏主循环
 * 管理游戏更新和渲染的固定时间步长循环
 */
export class GameLoop {
  /**
   * @param {Function} updateFn - 更新回调函数
   * @param {Function} renderFn - 渲染回调函数
   */
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    
    // 循环状态
    this.running = false;
    this.paused = false;
    this.lastTime = 0;
    this.rafId = null;
    
    // 固定时间步长
    this.fixedDeltaTime = 1 / 60; // 60 FPS
    this.maxDeltaTime = 0.1; // 最大增量时间（防止卡顿时跳帧过多）
    this.accumulator = 0;
    
    // 帧率统计
    this.fps = 0;
    this.frameCount = 0;
    this.fpsTimer = 0;
    this.deltaTime = 0;
    
    // 性能统计
    this.updateTime = 0;
    this.renderTime = 0;
    
    // 绑定循环函数
    this.loop = this.loop.bind(this);
  }
  
  /**
   * 开始游戏循环
   */
  start() {
    if (this.running) return;
    
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.frameCount = 0;
    this.fpsTimer = 0;
    
    this.rafId = requestAnimationFrame(this.loop);
    
    console.log('Game loop started');
  }
  
  /**
   * 停止游戏循环
   */
  stop() {
    if (!this.running) return;
    
    this.running = false;
    
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    
    console.log('Game loop stopped');
  }
  
  /**
   * 暂停游戏循环
   */
  pause() {
    this.paused = true;
  }
  
  /**
   * 恢复游戏循环
   */
  resume() {
    this.paused = false;
    this.lastTime = performance.now();
    this.accumulator = 0;
  }
  
  /**
   * 主循环
   * @param {number} currentTime - 当前时间戳
   */
  loop(currentTime) {
    if (!this.running) return;
    
    // 计算增量时间（秒）
    let deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    
    // 限制最大增量时间
    deltaTime = Math.min(deltaTime, this.maxDeltaTime);
    this.deltaTime = deltaTime;
    
    // 帧率统计
    this.frameCount++;
    this.fpsTimer += deltaTime;
    if (this.fpsTimer >= 1) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsTimer = 0;
    }
    
    // 非暂停状态才更新逻辑
    if (!this.paused) {
      // 固定时间步长更新
      this.accumulator += deltaTime;
      
      const updateStart = performance.now();
      
      while (this.accumulator >= this.fixedDeltaTime) {
        this.updateFn(this.fixedDeltaTime);
        this.accumulator -= this.fixedDeltaTime;
      }
      
      this.updateTime = performance.now() - updateStart;
    }
    
    // 渲染（即使暂停也渲染，用于显示暂停UI）
    const renderStart = performance.now();
    this.renderFn(deltaTime);
    this.renderTime = performance.now() - renderStart;
    
    // 请求下一帧
    this.rafId = requestAnimationFrame(this.loop);
  }
  
  /**
   * 获取当前FPS
   * @returns {number}
   */
  getFPS() {
    return this.fps;
  }
  
  /**
   * 获取帧间隔时间
   * @returns {number}
   */
  getDeltaTime() {
    return this.deltaTime;
  }
  
  /**
   * 获取固定时间步长
   * @returns {number}
   */
  getFixedDeltaTime() {
    return this.fixedDeltaTime;
  }
  
  /**
   * 获取性能统计
   * @returns {{ fps: number, updateTime: number, renderTime: number }}
   */
  getStats() {
    return {
      fps: this.fps,
      updateTime: this.updateTime.toFixed(2),
      renderTime: this.renderTime.toFixed(2)
    };
  }
}
