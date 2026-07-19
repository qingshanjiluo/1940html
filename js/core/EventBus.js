/**
 * EventBus - 事件总线
 * 用于模块间通信的发布-订阅模式
 */
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }
  
  /**
   * 监听事件
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   * @returns {Function} 取消监听函数
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    
    // 返回取消监听函数
    return () => this.off(event, callback);
  }
  
  /**
   * 监听一次性事件
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   */
  once(event, callback) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      callback(...args);
    };
    return this.on(event, wrapper);
  }
  
  /**
   * 取消监听
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   */
  off(event, callback) {
    if (!this.listeners.has(event)) return;
    this.listeners.get(event).delete(callback);
  }
  
  /**
   * 触发事件
   * @param {string} event - 事件名称
   * @param {*} data - 事件数据
   */
  emit(event, data) {
    if (!this.listeners.has(event)) return;
    
    for (const callback of this.listeners.get(event)) {
      try {
        callback(data);
      } catch (error) {
        console.error(`EventBus error in ${event}:`, error);
      }
    }
  }
  
  /**
   * 清除所有监听器
   */
  clear() {
    this.listeners.clear();
  }
}

// 全局事件总线实例
export const globalEventBus = new EventBus();
