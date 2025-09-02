import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { registerMicroApps, start } from 'qiankun';
import './globalState'; // 确保全局状态在应用启动时初始化
import eventBus, { EVENTS } from './utils/eventBus';

// 将事件总线挂载到全局
window.__GLOBAL_EVENT_BUS__ = eventBus;

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
);

registerMicroApps([
  {
    name: 'vue2-app',
    entry: '//localhost:8085', // Vue2服务端口
    container: '#subapp-container',
    activeRule: '/vue2',
    props: { 
      actions: window.__QIANKUN_ACTIONS__, 
      eventBus,
      EVENTS 
    },
  },
  {
    name: 'vue3-app',
    entry: '//localhost:8084', // Vue3服务端口
    container: '#subapp-container',
    activeRule: '/vue3',
    props: { 
      actions: window.__QIANKUN_ACTIONS__, 
      eventBus,
      EVENTS 
    },
  },
]);

// 启动 qiankun
start();