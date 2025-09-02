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
  mount(props) {
    console.log('[vue3] props from main framework', props);
    
    // 加载共享样式
    loadSharedStyles();
    
    render(props);
  },
  bootstrap() {
    console.log('[vue3] app bootstraped');
  },
  unmount() {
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