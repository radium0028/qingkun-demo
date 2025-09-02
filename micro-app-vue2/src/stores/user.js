import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
  state: () => ({
    // 用户基础信息
    user: null,
    
    // Vue2微应用特有的状态
    preferences: {
      theme: 'light',
      language: 'zh-CN',
    },
    
    // 应用状态
    isLoading: false,
    
    // 消息列表
    messages: [],
  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    userName: (state) => state.user?.name || 'Guest',
    userRole: (state) => state.user?.role || 'user',
  },

  actions: {
    // 设置用户信息（通过事件总线同步）
    setUser(userData) {
      this.user = userData;
      console.log('[Vue2 Store] 用户状态更新:', userData);
    },

    // 清空用户信息
    clearUser() {
      this.user = null;
      this.messages = [];
      console.log('[Vue2 Store] 用户状态已清空');
    },

    // 更新用户偏好设置
    updatePreferences(newPrefs) {
      this.preferences = { ...this.preferences, ...newPrefs };
      
      // 可以选择性地将重要偏好同步到全局事件总线
      if (window.__GLOBAL_EVENT_BUS__) {
        window.__GLOBAL_EVENT_BUS__.emit('config:update', {
          app: 'vue2-app',
          preferences: this.preferences
        }, { source: 'vue2-store' });
      }
    },

    // 添加消息
    addMessage(message) {
      this.messages.unshift({
        id: Date.now(),
        content: message,
        timestamp: new Date().toLocaleString(),
        from: 'vue2-app'
      });
      
      // 限制消息数量
      if (this.messages.length > 10) {
        this.messages = this.messages.slice(0, 10);
      }
    },

    // 发送消息到主应用（通过事件总线）
    sendMessage(content) {
      const message = {
        content,
        from: 'Vue2 App',
        timestamp: Date.now()
      };
      
      // 添加到本地消息列表
      this.addMessage(`发送: ${content}`);
      
      // 通过事件总线发送到其他应用
      if (window.__GLOBAL_EVENT_BUS__) {
        window.__GLOBAL_EVENT_BUS__.emit('message:send', message, {
          source: 'vue2-app'
        });
      }
    },

    // 设置加载状态
    setLoading(loading) {
      this.isLoading = loading;
    },

    // 从事件总线同步状态
    syncFromEventBus(eventData) {
      console.log('[Vue2 Store] 从事件总线同步状态:', eventData);
      
      // 根据不同的事件类型处理状态
      switch(eventData.type) {
        case 'user:login':
          this.setUser(eventData.data);
          break;
        case 'user:logout':
          this.clearUser();
          break;
        case 'message:receive':
          this.addMessage(`接收: ${eventData.data.content}`);
          break;
      }
    }
  },
});