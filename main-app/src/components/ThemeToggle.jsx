import React, { useState, useEffect } from 'react';
import { applyTheme, getCurrentTheme, toggleTheme, themes } from '../utils/theme';
import eventBus, { EVENTS } from '../utils/eventBus';

const ThemeToggle = () => {
  const [currentTheme, setCurrentTheme] = useState(getCurrentTheme());

  useEffect(() => {
    // 初始化主题
    applyTheme(currentTheme);
  }, []);

  const handleThemeToggle = () => {
    const newTheme = toggleTheme();
    setCurrentTheme(newTheme);
    
    // 应用新主题
    applyTheme(newTheme);
    
    // 更新qiankun全局状态
    if (window.__QIANKUN_ACTIONS__) {
      window.__QIANKUN_ACTIONS__.setGlobalState({ theme: newTheme });
    }
    
    // 通过事件总线通知其他应用
    eventBus.emit(EVENTS.THEME_CHANGE, {
      theme: newTheme,
      timestamp: Date.now()
    }, {
      source: 'main-app'
    });
  };

  const buttonStyle = {
    padding: '8px 16px',
    border: '1px solid var(--theme-border)',
    borderRadius: '4px',
    backgroundColor: 'var(--theme-surface)',
    color: 'var(--theme-text)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    transition: 'all 0.3s ease'
  };

  const iconStyle = {
    fontSize: '16px'
  };

  return (
    <button
      onClick={handleThemeToggle}
      style={buttonStyle}
      title={`切换到${themes[currentTheme === 'light' ? 'dark' : 'light'].displayName}`}
    >
      <span style={iconStyle}>
        {currentTheme === 'light' ? '🌙' : '☀️'}
      </span>
      <span>{themes[currentTheme].displayName}</span>
    </button>
  );
};

export default ThemeToggle;