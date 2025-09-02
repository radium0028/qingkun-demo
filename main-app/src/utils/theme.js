/**
 * 全局主题管理工具
 */

// 主题配置
export const themes = {
  light: {
    name: 'light',
    displayName: '浅色主题',
    colors: {
      primary: '#1976d2',
      secondary: '#dc004e',
      background: '#ffffff',
      surface: '#f5f5f5',
      text: '#212121',
      textSecondary: '#757575',
      border: '#e0e0e0'
    }
  },
  dark: {
    name: 'dark',
    displayName: '深色主题',
    colors: {
      primary: '#90caf9',
      secondary: '#f48fb1',
      background: '#121212',
      surface: '#1e1e1e',
      text: '#ffffff',
      textSecondary: '#aaaaaa',
      border: '#333333'
    }
  }
};

// 应用主题到HTML根元素
export const applyTheme = (themeName) => {
  const theme = themes[themeName] || themes.light;
  const root = document.documentElement;
  
  // 设置CSS变量
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--theme-${key}`, value);
  });
  
  // 设置data属性用于CSS选择器
  root.setAttribute('data-theme', theme.name);
  
  // 持久化到localStorage
  localStorage.setItem('global-theme', theme.name);
  
  console.log(`[Theme] 应用主题: ${theme.displayName}`);
};

// 获取当前主题
export const getCurrentTheme = () => {
  return localStorage.getItem('global-theme') || 'light';
};

// 切换主题
export const toggleTheme = () => {
  const current = getCurrentTheme();
  const next = current === 'light' ? 'dark' : 'light';
  return next;
};

// 初始化主题
export const initTheme = () => {
  const currentTheme = getCurrentTheme();
  applyTheme(currentTheme);
};