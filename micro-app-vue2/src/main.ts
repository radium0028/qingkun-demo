import Vue from 'vue';
import App from './App.vue';
import { renderWithQiankun, qiankunWindow } from 'vite-plugin-qiankun/dist/helper';
import { createPinia, PiniaVuePlugin } from 'pinia';

Vue.config.productionTip = false;

// 安装Pinia插件
Vue.use(PiniaVuePlugin);

let instance: any = null;
let pinia: any = null;

function render(props: any = {}) {
  const { container } = props;
  
  // 创建Pinia实例
  pinia = createPinia();
  
  instance = new Vue({
    pinia,
    render: (h) => h(App),
  }).$mount(container ? container.querySelector('#app') : '#app');
}

renderWithQiankun({
  mount(props) {
    console.log('[vue2] props from main framework', props);
    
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
  },
  bootstrap() {
    console.log('[vue2] app bootstraped');
  },
  unmount() {
    if (instance) {
      instance.$destroy();
      instance = null;
    }
    if (pinia) {
      pinia = null;
    }
    
    // 清理全局引用
    delete window.__GLOBAL_EVENT_BUS__;
    delete window.__EVENTS__;
    
    console.log('[vue2] app unmounted');
  },
});

// 单独运行时
if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
  render();
}