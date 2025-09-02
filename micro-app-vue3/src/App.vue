<template>
  <div class="vue-app-container">
    <h2>Vue 3 Micro-App (Composition API)</h2>
    
    <div class="user-section">
      <h3>用户信息</h3>
      <p v-if="userStore.isLoggedIn">
        欢迎, {{ userStore.userName }}! (角色: {{ userStore.userRole }})
      </p>
      <p v-else>用户未登录</p>
      
      <div class="app-info">
        <p>应用版本: {{ userStore.appInfo.version }}</p>
        <p>Composition API: {{ userStore.appInfo.compositionAPI ? '是' : '否' }}</p>
        <p>模式: {{ userStore.appInfo.mode }}</p>
      </div>
      
      <div class="user-preferences" v-if="userStore.isLoggedIn">
        <p>主题: {{ userStore.preferences.theme }} | 语言: {{ userStore.preferences.language }}</p>
        <div class="preference-buttons">
          <button @click="toggleTheme">切换主题</button>
          <button @click="toggleMode">切换模式</button>
        </div>
      </div>
    </div>
    
    <div class="communication-section">
      <h3>跨应用通信</h3>
      <div class="message-controls">
        <input 
          v-model="messageInput" 
          placeholder="输入要发送的消息..." 
          @keyup.enter="sendMessage"
        />
        <button @click="sendMessage" :disabled="!messageInput.trim()">
          发送消息
        </button>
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
import { defineComponent, ref, onMounted, getCurrentInstance } from 'vue';
import { useUserStore } from './stores/user.js';

export default defineComponent({
  name: 'App',
  setup() {
    const instance = getCurrentInstance();
    const userStore = useUserStore();
    const messageInput = ref('');

    const setupEventBusListeners = () => {
      if (window.__GLOBAL_EVENT_BUS__ && window.__EVENTS__) {
        const eventBus = window.__GLOBAL_EVENT_BUS__;
        const EVENTS = window.__EVENTS__;
        
        // 监听用户登录事件
        eventBus.on(EVENTS.USER_LOGIN, (userData) => {
          console.log('[Vue3] 接收到登录事件:', userData);
          userStore.syncFromEventBus({ type: 'user:login', data: userData });
        }, { appName: 'vue3-app' });
        
        // 监听用户登出事件
        eventBus.on(EVENTS.USER_LOGOUT, () => {
          console.log('[Vue3] 接收到登出事件');
          userStore.syncFromEventBus({ type: 'user:logout' });
        }, { appName: 'vue3-app' });
        
        // 监听消息接收事件
        eventBus.on(EVENTS.MESSAGE_RECEIVE, (messageData) => {
          console.log('[Vue3] 接收到消息:', messageData);
          userStore.syncFromEventBus({ type: 'message:receive', data: messageData });
        }, { appName: 'vue3-app' });
      }
    };

    onMounted(() => {
      // 监听传统 qiankun 全局状态变化（保持向后兼容）
      if (instance && instance.appContext.config.globalProperties.$actions) {
        const actions = instance.appContext.config.globalProperties.$actions;
        
        actions.onGlobalStateChange((newState) => {
          console.log('vue3 app qiankun state change', newState);
          if (newState.user) {
            userStore.setUser(newState.user);
          }
        }, true);
      }
      
      // 设置事件总线监听器
      setupEventBusListeners();
    });

    const sendMessage = () => {
      if (!messageInput.value.trim()) return;
      
      // 通过 Pinia store 发送消息（使用事件总线）
      userStore.sendMessage(messageInput.value);
      messageInput.value = '';
    };

    const sendLegacyMessage = () => {
      // 保持传统 qiankun 通信方式的兼容性
      if (instance && instance.appContext.config.globalProperties.$actions) {
        instance.appContext.config.globalProperties.$actions.setGlobalState({ 
          message: 'Hello from Vue3 App (qiankun)' 
        });
      }
      userStore.addMessage('发送传统消息: Hello from Vue3 App (qiankun)');
    };

    const toggleTheme = () => {
      const newTheme = userStore.preferences.theme === 'light' ? 'dark' : 'light';
      userStore.updatePreferences({ theme: newTheme });
    };

    const toggleMode = () => {
      userStore.toggleMode();
    };

    return {
      userStore,
      messageInput,
      sendMessage,
      sendLegacyMessage,
      toggleTheme,
      toggleMode,
    };
  },
});
</script>

<style scoped>
.vue-app-container {
  border: 2px solid #42b983;
  padding: 20px;
  margin-top: 20px;
  border-radius: 8px;
  font-family: Arial, sans-serif;
}

.user-section, .communication-section {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f0f8ff;
  border-radius: 5px;
}

.user-section h3, .communication-section h3 {
  margin-top: 0;
  color: #333;
  border-bottom: 1px solid #42b983;
  padding-bottom: 5px;
}

.app-info {
  margin: 10px 0;
  padding: 10px;
  background-color: #e8f5e8;
  border-radius: 4px;
  font-size: 14px;
}

.app-info p {
  margin: 5px 0;
}

.user-preferences {
  margin-top: 10px;
  padding: 10px;
  background-color: #e8f4f8;
  border-radius: 4px;
}

.preference-buttons {
  margin-top: 10px;
}

.preference-buttons button {
  padding: 5px 10px;
  margin-right: 10px;
  background-color: #42b983;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  color: white;
  font-size: 12px;
}

.preference-buttons button:hover {
  background-color: #369970;
}

.message-controls {
  margin-bottom: 15px;
}

.message-controls input {
  width: 200px;
  padding: 8px;
  margin-right: 10px;
  border: 1px solid #42b983;
  border-radius: 4px;
}

.message-controls input:focus {
  outline: none;
  border-color: #369970;
  box-shadow: 0 0 5px rgba(66, 185, 131, 0.3);
}

.message-controls button {
  padding: 8px 15px;
  margin-right: 10px;
  background-color: #42b983;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: white;
}

.message-controls button:hover:not(:disabled) {
  background-color: #369970;
}

.message-controls button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.messages {
  margin-top: 15px;
}

.message-list {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #42b983;
  border-radius: 4px;
  padding: 10px;
  background-color: white;
}

.message-item {
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  border-bottom: 1px solid #e0f2e0;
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
  color: #42b983;
  font-style: italic;
}
</style>