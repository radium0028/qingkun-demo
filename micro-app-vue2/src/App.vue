<template>
  <div id="app" class="vue-app-container">
    <h2>Vue 2 Micro-App (Vite)</h2>
    <div class="user-section">
      <h3>用户信息</h3>
      <p v-if="isLoggedIn">欢迎, {{ userName }}! (角色: {{ userRole }})</p>
      <p v-else>用户未登录</p>
      <div class="user-preferences" v-if="isLoggedIn">
        <p>主题: {{ preferences.theme }} | 语言: {{ preferences.language }}</p>
        <button @click="toggleTheme">切换主题</button>
      </div>
    </div>
    
    <div class="communication-section">
      <h3>跨应用通信</h3>
      <div class="message-controls">
        <input v-model="messageInput" placeholder="输入要发送的消息..." />
        <button @click="sendMessage" :disabled="!messageInput.trim()">发送消息</button>
        <button @click="sendLegacyMessage">发送传统消息 (qiankun)</button>
      </div>
      
      <div class="messages" v-if="userStore.messages.length > 0">
        <h4>消息历史</h4>
        <div class="message-list">
          <div v-for="msg in userStore.messages" :key="msg.id" class="message-item">
            <span class="message-time">{{ msg.timestamp }}</span>
            <span class="message-content">{{ msg.content }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="loading" v-if="userStore.isLoading">
      数据加载中...
    </div>
  </div>
</template>

<script>
import { useUserStore } from './stores/user.js';

export default {
  name: 'App',
  data() {
    return {
      messageInput: '',
    };
  },
  computed: {
    userStore() {
      return useUserStore();
    },
    isLoggedIn() {
      return this.userStore.isLoggedIn;
    },
    userName() {
      return this.userStore.userName;
    },
    userRole() {
      return this.userStore.userRole;
    },
    preferences() {
      return this.userStore.preferences;
    },
  },
  created() {
    const userStore = useUserStore();
    
    // 监听传统 qiankun 全局状态变化（保持向后兼容）
    if (this.$actions) {
      this.$actions.onGlobalStateChange((state) => {
        console.log('vue2 app qiankun state change', state);
        if (state.user) {
          userStore.setUser(state.user);
        }
      }, true);
    }
    
    // 监听事件总线事件
    this.setupEventBusListeners();
  },
  methods: {
    setupEventBusListeners() {
      const userStore = useUserStore();
      
      if (window.__GLOBAL_EVENT_BUS__ && window.__EVENTS__) {
        const eventBus = window.__GLOBAL_EVENT_BUS__;
        const EVENTS = window.__EVENTS__;
        
        // 监听用户登录事件
        eventBus.on(EVENTS.USER_LOGIN, (userData) => {
          console.log('[Vue2] 接收到登录事件:', userData);
          userStore.syncFromEventBus({ type: 'user:login', data: userData });
        }, { appName: 'vue2-app' });
        
        // 监听用户登出事件
        eventBus.on(EVENTS.USER_LOGOUT, () => {
          console.log('[Vue2] 接收到登出事件');
          userStore.syncFromEventBus({ type: 'user:logout' });
        }, { appName: 'vue2-app' });
        
        // 监听消息接收事件
        eventBus.on(EVENTS.MESSAGE_RECEIVE, (messageData) => {
          console.log('[Vue2] 接收到消息:', messageData);
          userStore.syncFromEventBus({ type: 'message:receive', data: messageData });
        }, { appName: 'vue2-app' });
      }
    },
    
    sendMessage() {
      if (!this.messageInput.trim()) return;
      
      // 通过 Pinia store 发送消息（使用事件总线）
      this.userStore.sendMessage(this.messageInput);
      this.messageInput = '';
    },
    
    sendLegacyMessage() {
      // 保持传统 qiankun 通信方式的兼容性
      if (this.$actions) {
        this.$actions.setGlobalState({ 
          message: 'Hello from Vue2 App (qiankun)' 
        });
      }
      this.userStore.addMessage('发送传统消息: Hello from Vue2 App (qiankun)');
    },
    
    toggleTheme() {
      const newTheme = this.userStore.preferences.theme === 'light' ? 'dark' : 'light';
      this.userStore.updatePreferences({ theme: newTheme });
    },
  },
};
</script>

<style>
.vue-app-container {
  border: 2px solid #f0ad4e;
  padding: 20px;
  margin-top: 20px;
  border-radius: 8px;
  font-family: Arial, sans-serif;
}

.user-section, .communication-section {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 5px;
}

.user-section h3, .communication-section h3 {
  margin-top: 0;
  color: #333;
  border-bottom: 1px solid #ddd;
  padding-bottom: 5px;
}

.user-preferences {
  margin-top: 10px;
  padding: 10px;
  background-color: #e8f4f8;
  border-radius: 4px;
}

.message-controls {
  margin-bottom: 15px;
}

.message-controls input {
  width: 200px;
  padding: 8px;
  margin-right: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.message-controls button {
  padding: 8px 15px;
  margin-right: 10px;
  background-color: #f0ad4e;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: white;
}

.message-controls button:hover:not(:disabled) {
  background-color: #ec971f;
}

.message-controls button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.user-preferences button {
  padding: 5px 10px;
  background-color: #5bc0de;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  color: white;
  font-size: 12px;
}

.user-preferences button:hover {
  background-color: #46b8da;
}

.messages {
  margin-top: 15px;
}

.message-list {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 10px;
  background-color: white;
}

.message-item {
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  border-bottom: 1px solid #eee;
}

.message-item:last-child {
  border-bottom: none;
}

.message-time {
  font-size: 12px;
  color: #666;
  min-width: 120px;
}

.message-content {
  flex: 1;
  margin-left: 10px;
}

.loading {
  text-align: center;
  padding: 20px;
  color: #666;
  font-style: italic;
}
</style>