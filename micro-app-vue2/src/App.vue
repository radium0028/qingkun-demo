<template>
  <div id="app" class="vue-app-container">
    <div class="app-header">
      <h2>Vue 2 Micro-App (Vite)</h2>
      <ThemeToggle />
    </div>
    <div class="user-section">
      <h3>用户信息</h3>
      <p v-if="isLoggedIn">欢迎, {{ userName }}! (角色: {{ userRole }})</p>
      <p v-else>用户未登录</p>
    </div>
    
    <div class="communication-section">
      <h3>跨应用通信</h3>
      <div class="message-controls">
        <input v-model="messageInput" placeholder="输入要发送的消息..." />
        <button @click="handleSendMessage" :disabled="!messageInput.trim()">发送消息</button>
        <button @click="sendLegacyMessage">发送传统消息 (qiankun)</button>
      </div>
      
      <div class="messages" v-if="messages.length > 0">
        <h4>消息历史</h4>
        <div class="message-list">
          <div v-for="msg in messages" :key="msg.id" class="message-item">
            <span class="message-time">{{ msg.timestamp }}</span>
            <span class="message-content">{{ msg.content }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="loading" v-if="isLoading">
      数据加载中...
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';
import ThemeToggle from './components/ThemeToggle.vue';
import { initTheme } from './utils/theme';

export default {
  name: 'App',
  components: {
    ThemeToggle
  },
  data() {
    return {
      messageInput: '',
    };
  },
  computed: {
    ...mapState(['user', 'preferences', 'messages', 'isLoading']),
    ...mapGetters(['isLoggedIn', 'userName', 'userRole']),
  },
  created() {
    // 初始化主题
    initTheme();
    
    // 监听传统 qiankun 全局状态变化（保持向后兼容）
    if (this.$actions) {
      this.$actions.onGlobalStateChange((state) => {
        console.log('vue2 app qiankun state change', state);
        if (state.user) {
          this.setUser(state.user); // Use action
        }
      }, true);
    }
    
    // 监听事件总线事件
    this.setupEventBusListeners();
  },
  methods: {
    ...mapActions([
      'setUser',
      'addMessage',
      'sendMessage',
      'syncFromEventBus',
      'updatePreferences'
    ]),
    setupEventBusListeners() {
      if (window.__GLOBAL_EVENT_BUS__ && window.__EVENTS__) {
        const eventBus = window.__GLOBAL_EVENT_BUS__;
        const EVENTS = window.__EVENTS__;
        
        // 监听用户登录事件
        eventBus.on(EVENTS.USER_LOGIN, (userData) => {
          console.log('[Vue2] 接收到登录事件:', userData);
          this.syncFromEventBus({ type: 'user:login', data: userData });
        }, { appName: 'vue2-app' });
        
        // 监听用户登出事件
        eventBus.on(EVENTS.USER_LOGOUT, () => {
          console.log('[Vue2] 接收到登出事件');
          this.syncFromEventBus({ type: 'user:logout' });
        }, { appName: 'vue2-app' });
        
        // 监听消息接收事件
        eventBus.on(EVENTS.MESSAGE_RECEIVE, (messageData) => {
          console.log('[Vue2] 接收到消息:', messageData);
          this.syncFromEventBus({ type: 'message:receive', data: messageData });
        }, { appName: 'vue2-app' });
      }
    },
    
    handleSendMessage() {
        if (!this.messageInput.trim()) return;
        this.sendMessage(this.messageInput); // Use action
        this.messageInput = '';
    },
    
    sendLegacyMessage() {
      // 保持传统 qiankun 通信方式的兼容性
      if (this.$actions) {
        this.$actions.setGlobalState({ 
          message: 'Hello from Vue2 App (qiankun)' 
        });
      }
      this.addMessage('发送传统消息: Hello from Vue2 App (qiankun)'); // Use action
    },
  },
};
</script>

<style>
/* Vue2 应用样式 - 与Vue3保持完全一致 */
/* 共享样式已通过 shared-styles.css 加载 */
</style>