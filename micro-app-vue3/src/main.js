import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { renderWithQiankun, qiankunWindow } from 'vite-plugin-qiankun/dist/helper';

// 动态加载共享样式
function loadSharedStyles() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'http://localhost:5173/shared-styles.css'; // 主应用的shared-styles.css
  link.id = 'shared-styles-vue3';
  document.head.appendChild(link);
}

let instance = null;
let pinia = null;
let globalStateUnsubscribe = null;

function render(props = {}) {
  const { container } = props;
  
  // 创建Pinia实例
  pinia = createPinia();
  
  instance = createApp(App);
  
  // 安装Pinia
  instance.use(pinia);
  
  // 将qiankun的通信方法绑定到Vue应用实例
  if (props && props.actions) {
    instance.config.globalProperties.$actions = props.actions;
  }
  
  // 绑定事件总线到全局属性
  if (props && props.eventBus) {
    instance.config.globalProperties.$eventBus = props.eventBus;
    instance.config.globalProperties.$EVENTS = props.EVENTS;
    
    // 将事件总线也挂载到全局，方便store访问
    window.__GLOBAL_EVENT_BUS__ = props.eventBus;
    window.__EVENTS__ = props.EVENTS;
  }
  
  instance.mount(container ? container.querySelector('#app') : '#app');
}

renderWithQiankun({
  async mount(props) {
    console.log('[vue3] props from main framework', props);
    
    // 加载共享样式
    loadSharedStyles();
    
    render(props);
    
    // 挂载后立即同步主应用的全局状态
    if (props.actions && instance) {
      const { useUserStore } = await import('./stores/user.js');
      const userStore = useUserStore();
      
      // 监听全局状态变化
      globalStateUnsubscribe = props.actions.onGlobalStateChange((state) => {
        console.log('[Vue3] 接收到全局状态变化:', state);
        if (state.user) {
          userStore.setUser(state.user);
        }
        if (state.user === null) {
          userStore.clearUser();
        }
      }, true);
    }
  },
  bootstrap() {
    console.log('[vue3] app bootstraped');
  },
  unmount() {
    // 清理全局状态订阅
    if (globalStateUnsubscribe) {
      globalStateUnsubscribe();
      globalStateUnsubscribe = null;
    }
    
    if (instance) {
      instance.unmount();
      instance = null;
    }
    if (pinia) {
      pinia = null;
    }
    
    // 清理共享样式
    const sharedStyles = document.getElementById('shared-styles-vue3');
    if (sharedStyles) {
      sharedStyles.remove();
    }
    
    // 清理全局引用
    delete window.__GLOBAL_EVENT_BUS__;
    delete window.__EVENTS__;
    
    console.log('[vue3] app unmounted');
  },
});

// 单独运行时
if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
  loadSharedStyles(); // 独立运行时也加载共享样式
  render();
}