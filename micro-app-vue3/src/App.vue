<template>
  <div id="app" class="vue-app-container">
    <div class="app-header">
      <h2>Vue 3 Micro-App (Vite)</h2>
      <ThemeToggle />
    </div>
    <div class="user-section">
      <h3>用户信息</h3>
      <p v-if="userStore.isLoggedIn">欢迎, {{ userStore.userName }}! (角色: {{ userStore.userRole }})</p>
      <p v-else>用户未登录</p>
    </div>
    
    <div class="communication-section">
      <h3>跨应用通信</h3>
      <div class="message-controls">
        <input v-model="messageInput" placeholder="输入要发送的消息..." />
        <button @click="handleSendMessage" :disabled="!messageInput.trim()">发送消息</button>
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
import ThemeToggle from './components/ThemeToggle.vue';
import { initTheme } from './utils/theme';

export default defineComponent({
  name: 'App',
  components: {
    ThemeToggle
  },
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
      // 初始化主题
      initTheme();
      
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

    const handleSendMessage = () => {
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


    return {
      userStore,
      messageInput,
      handleSendMessage,
      sendLegacyMessage,
    };
  },
});
</script>

<style>
/* Vue3 应用样式 - 与Vue2保持完全一致 */
/* 共享样式已通过 shared-styles.css 加载 */
</style>