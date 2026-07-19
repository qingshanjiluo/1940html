/**
 * ObjectPool - 对象池
 * 用于复用频繁创建/销毁的对象，减少垃圾回收
 */
export class ObjectPool {
  /**
   * @param {Function} createFn - 创建对象的工厂函数
   * @param {Function} resetFn - 重置对象的函数
   * @param {number} initialSize - 初始池大小
   */
  constructor(createFn, resetFn, initialSize = 20) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.pool = [];
    this.active = new Set();
    
    // 预创建对象
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn());
    }
  }
  
  /**
   * 从池中获取一个对象
   * @param {...*} args - 传递给重置函数的参数
   * @returns {*}
   */
  get(...args) {
    let obj;
    
    if (this.pool.length > 0) {
      obj = this.pool.pop();
    } else {
      obj = this.createFn();
    }
    
    this.resetFn(obj, ...args);
    this.active.add(obj);
    
    return obj;
  }
  
  /**
   * 归还对象到池中
   * @param {*} obj - 要归还的对象
   */
  release(obj) {
    if (this.active.has(obj)) {
      this.active.delete(obj);
      this.pool.push(obj);
    }
  }
  
  /**
   * 归还所有活跃对象
   */
  releaseAll() {
    for (const obj of this.active) {
      this.pool.push(obj);
    }
    this.active.clear();
  }
  
  /**
   * 获取活跃对象数量
   * @returns {number}
   */
  getActiveCount() {
    return this.active.size;
  }
  
  /**
   * 获取池中可用对象数量
   * @returns {number}
   */
  getAvailableCount() {
    return this.pool.length;
  }
  
  /**
   * 遍历所有活跃对象
   * @param {Function} callback - 回调函数
   */
  forEach(callback) {
    for (const obj of this.active) {
      callback(obj);
    }
  }
}

/**
 * BulletPool - 炮弹对象池（示例）
 */
export class BulletPool extends ObjectPool {
  constructor() {
    super(
      () => ({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        damage: 0,
        penetration: 0,
        active: false,
        lifetime: 0
      }),
      (bullet, x, y, vx, vy, damage, penetration) => {
        bullet.x = x;
        bullet.y = y;
        bullet.vx = vx;
        bullet.vy = vy;
        bullet.damage = damage;
        bullet.penetration = penetration;
        bullet.active = true;
        bullet.lifetime = 3; // 3秒后自动销毁
      },
      50 // 预创建50发炮弹
    );
  }
}

/**
 * EffectPool - 特效对象池
 */
export class EffectPool extends ObjectPool {
  constructor() {
    super(
      () => ({
        x: 0,
        y: 0,
        type: '',
        frame: 0,
        maxFrame: 0,
        frameTime: 0,
        currentFrameTime: 0,
        active: false
      }),
      (effect, x, y, type, maxFrame, frameTime) => {
        effect.x = x;
        effect.y = y;
        effect.type = type;
        effect.frame = 0;
        effect.maxFrame = maxFrame;
        effect.frameTime = frameTime;
        effect.currentFrameTime = 0;
        effect.active = true;
      },
      30 // 预创建30个特效
    );
  }
}
