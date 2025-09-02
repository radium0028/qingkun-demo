/**
 * 全局事件总线 - 用于qiankun微前端应用间通信
 * 基于发布订阅模式，支持跨应用状态同步
 */

class EventBus {
  constructor() {
    this.events = new Map();
    this.middlewares = [];
    
    // 调试模式
    this.debug = process.env.NODE_ENV === 'development';
    
    if (this.debug) {
      console.log('[EventBus] 全局事件总线已初始化');
    }
  }

  /**
   * 订阅事件
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   * @param {Object} options - 配置选项
   */
  on(event, callback, options = {}) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    
    const listener = {
      callback,
      once: options.once || false,
      appName: options.appName || 'unknown',
      priority: options.priority || 0
    };
    
    this.events.get(event).push(listener);
    
    // 按优先级排序
    this.events.get(event).sort((a, b) => b.priority - a.priority);
    
    if (this.debug) {
      console.log(`[EventBus] 订阅事件: ${event}, 应用: ${listener.appName}`);
    }
    
    return () => this.off(event, callback);
  }

  /**
   * 订阅一次性事件
   */
  once(event, callback, options = {}) {
    return this.on(event, callback, { ...options, once: true });
  }

  /**
   * 取消订阅
   */
  off(event, callback) {
    if (!this.events.has(event)) return;
    
    const listeners = this.events.get(event);
    const index = listeners.findIndex(listener => listener.callback === callback);
    
    if (index > -1) {
      listeners.splice(index, 1);
      if (this.debug) {
        console.log(`[EventBus] 取消订阅事件: ${event}`);
      }
    }
  }

  /**
   * 发布事件
   * @param {string} event - 事件名称
   * @param {*} data - 事件数据
   * @param {Object} meta - 元数据
   */
  emit(event, data, meta = {}) {
    if (!this.events.has(event)) return;

    const eventData = {
      type: event,
      data,
      timestamp: Date.now(),
      source: meta.source || 'unknown',
      ...meta
    };

    // 执行中间件
    let processedData = eventData;
    for (const middleware of this.middlewares) {
      processedData = middleware(processedData) || processedData;
    }

    if (this.debug) {
      console.log(`[EventBus] 发布事件: ${event}`, processedData);
    }

    const listeners = this.events.get(event).slice(); // 创建副本避免修改问题
    
    listeners.forEach(listener => {
      try {
        listener.callback(processedData.data, processedData);
        
        // 一次性监听器处理
        if (listener.once) {
          this.off(event, listener.callback);
        }
      } catch (error) {
        console.error(`[EventBus] 事件处理出错: ${event}`, error);
      }
    });
  }

  /**
   * 添加中间件
   */
  use(middleware) {
    if (typeof middleware === 'function') {
      this.middlewares.push(middleware);
    }
  }

  /**
   * 清空所有事件监听器
   */
  clear() {
    this.events.clear();
    if (this.debug) {
      console.log('[EventBus] 清空所有事件监听器');
    }
  }

  /**
   * 获取事件列表
   */
  getEvents() {
    return Array.from(this.events.keys());
  }

  /**
   * 获取事件监听器数量
   */
  getListenerCount(event) {
    return this.events.has(event) ? this.events.get(event).length : 0;
  }
}

// 创建全局单例
const globalEventBus = new EventBus();

// 状态管理专用事件常量
export const EVENTS = {
  // 用户状态事件
  USER_LOGIN: 'user:login',
  USER_LOGOUT: 'user:logout',
  USER_UPDATE: 'user:update',
  
  // 应用状态事件
  APP_READY: 'app:ready',
  APP_ERROR: 'app:error',
  
  // 消息通信事件
  MESSAGE_SEND: 'message:send',
  MESSAGE_RECEIVE: 'message:receive',
  
  // 主题/配置事件
  THEME_CHANGE: 'theme:change',
  CONFIG_UPDATE: 'config:update'
};

// 中间件：状态持久化
globalEventBus.use((eventData) => {
  if (eventData.type.includes('user:') && eventData.data) {
    // 可以在这里添加状态持久化逻辑
    // localStorage.setItem('userState', JSON.stringify(eventData.data));
  }
  return eventData;
});

export default globalEventBus;
export { EventBus };