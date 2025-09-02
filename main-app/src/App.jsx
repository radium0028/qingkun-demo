import { useState, useEffect } from 'react';
import eventBus, { EVENTS } from './utils/eventBus';
import ThemeToggle from './components/ThemeToggle';
import { initTheme } from './utils/theme';
import './App.css';

function App() {
  const [state, setState] = useState({});

  useEffect(() => {
    // 初始化主题
    initTheme();
    
    // 获取全局actions实例
    const actions = window.__QIANKUN_ACTIONS__;
    if (!actions) {
      console.error('Qiankun actions not found!');
      return;
    }

    // 监听传统qiankun全局状态变化
    const unsubscribeGlobalState = actions.onGlobalStateChange((newState, prev) => {
      console.log('main app state change', newState);
      setState(newState);
    }, true);

    // 监听事件总线状态变化
    const unsubscribeUser = eventBus.on(EVENTS.USER_LOGIN, (userData) => {
      console.log('[EventBus] 主应用接收到登录事件:', userData);
      // 保存到localStorage
      localStorage.setItem('global-user', JSON.stringify(userData));
      // 设置用户状态到qiankun全局状态
      actions.setGlobalState({ user: userData });
    }, { appName: 'main-app' });

    const unsubscribeLogout = eventBus.on(EVENTS.USER_LOGOUT, () => {
      console.log('[EventBus] 主应用接收到登出事件');
      // 清除localStorage
      localStorage.removeItem('global-user');
      // 清除用户状态
      actions.setGlobalState({ user: null });
    }, { appName: 'main-app' });

    const unsubscribeMessage = eventBus.on(EVENTS.MESSAGE_SEND, (messageData) => {
      console.log('[EventBus] 主应用接收到消息:', messageData);
      // 直接更新React状态
      setState(prevState => ({
        ...prevState,
        message: messageData.content
      }));
      
      // 同时设置到qiankun全局状态（供其他微应用使用）
      actions.setGlobalState({ 
        message: messageData.content,
        timestamp: Date.now()
      });
    }, { appName: 'main-app' });

    // 监听消息接收事件（用于显示从其他应用发送过来的消息）
    const unsubscribeReceive = eventBus.on(EVENTS.MESSAGE_RECEIVE, (messageData) => {
      console.log('[EventBus] 主应用接收到MESSAGE_RECEIVE事件:', messageData);
      // 直接更新React状态
      setState(prevState => ({
        ...prevState,
        message: messageData.content
      }));
      
      // 同时设置到qiankun全局状态（供其他微应用使用）
      actions.setGlobalState({ 
        message: messageData.content,
        timestamp: Date.now()
      });
    }, { appName: 'main-app' });

    // 组件卸载时清理订阅
    return () => {
      if (unsubscribeGlobalState) unsubscribeGlobalState();
      unsubscribeUser();
      unsubscribeLogout();
      unsubscribeMessage();
      unsubscribeReceive();
    };
  }, []);

  function login() {
    const userData = { name: 'John Doe', id: 1, role: 'admin' };
    
    // 发布登录事件
    eventBus.emit(EVENTS.USER_LOGIN, userData, { 
      source: 'main-app',
      timestamp: Date.now() 
    });
  }

  function logout() {
    // 发布登出事件
    eventBus.emit(EVENTS.USER_LOGOUT, null, { 
      source: 'main-app',
      timestamp: Date.now() 
    });
  }

  return (
    <div className="main-app-container">
      <header className="main-app-header">
        <h1>Qiankun Demo - Main App (React)</h1>
        <nav>
          <a href="/vue2">Vue 2 App</a>
          <a href="/vue3">Vue 3 App</a>
        </nav>
        <ThemeToggle />
        <div className="user-info">
          {state.user ? (
            <>
              <span>Welcome, {state.user.name}!</span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <button onClick={login}>Login</button>
          )}
        </div>
      </header>
      <div className="main-app-content">
        <p>Message from micro-app: {state.message || 'none'}</p>
        {/* 微应用容器 */}
        <div id="subapp-container"></div>
      </div>
    </div>
  );
}

export default App;