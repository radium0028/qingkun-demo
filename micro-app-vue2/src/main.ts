import Vue from 'vue';
import App from './App.vue';
import { renderWithQiankun, qiankunWindow } from 'vite-plugin-qiankun/dist/helper';
import store from './stores';

// 动态加载共享样式
function loadSharedStyles() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'http://localhost:5173/shared-styles.css'; // 主应用的shared-styles.css
  link.id = 'shared-styles-vue2';
  document.head.appendChild(link);
}

Vue.config.productionTip = false;

let instance: any = null;

function render(props: any = {}) {
  const { container } = props;
  
  instance = new Vue({
    store,
    render: (h) => h(App),
  }).$mount(container ? container.querySelector('#app') : '#app');
}

renderWithQiankun({
  mount(props) {
    console.log('[vue2] props from main framework', props);
    
    // 加载共享样式
    loadSharedStyles();
    
    // 将qiankun的通信方法绑定到Vue原型上
    if (props.actions) {
      Vue.prototype.$actions = props.actions;
    }
    
    // 绑定事件总线到Vue原型
    if (props.eventBus) {
      Vue.prototype.$eventBus = props.eventBus;
      Vue.prototype.$EVENTS = props.EVENTS;
      
      // 将事件总线也挂载到全局，方便store访问
      window.__GLOBAL_EVENT_BUS__ = props.eventBus;
      window.__EVENTS__ = props.EVENTS;
    }
    
    render(props);
    
    // 挂载后立即同步主应用的全局状态
    if (props.actions && instance) {
      // 监听全局状态变化
      const unsubscribe = props.actions.onGlobalStateChange((state) => {
        console.log('[Vue2] 接收到全局状态变化:', state);
        if (state.user && instance.$store) {
          instance.$store.dispatch('setUser', state.user);
        }
        if (state.user === null && instance.$store) {
          instance.$store.dispatch('clearUser');
        }
      }, true);
      
      // 将取消订阅函数保存到实例上，用于unmount时清理
      instance._unsubscribeGlobalState = unsubscribe;
    }
  },
  bootstrap() {
    console.log('[vue2] app bootstraped');
  },
  unmount() {
    if (instance) {
      // 清理全局状态订阅
      if (instance._unsubscribeGlobalState) {
        instance._unsubscribeGlobalState();
        instance._unsubscribeGlobalState = null;
      }
      
      instance.$destroy();
      instance = null;
    }
    
    // 清理共享样式
    const sharedStyles = document.getElementById('shared-styles-vue2');
    if (sharedStyles) {
      sharedStyles.remove();
    }
    
    // 清理全局引用
    delete window.__GLOBAL_EVENT_BUS__;
    delete window.__EVENTS__;
    
    console.log('[vue2] app unmounted');
  },
});

// 单独运行时
if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
  loadSharedStyles(); // 独立运行时也加载共享样式
  render();
}