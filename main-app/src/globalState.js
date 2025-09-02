import { initGlobalState } from 'qiankun';

// 确保全局状态只初始化一次
if (!window.__QIANKUN_ACTIONS__) {
  // 从localStorage恢复用户状态
  let savedUser = null;
  try {
    const savedUserStr = localStorage.getItem('global-user');
    if (savedUserStr) {
      savedUser = JSON.parse(savedUserStr);
    }
  } catch (error) {
    console.warn('Failed to parse saved user data:', error);
  }
  
  // 初始化全局状态
  const initialState = {
    user: savedUser,
    message: '',
    theme: localStorage.getItem('global-theme') || 'light', // 添加主题状态，默认为浅色
  };
  
  // 创建全局actions并存储在window对象上
  window.__QIANKUN_ACTIONS__ = initGlobalState(initialState);
  
  console.log('qiankun全局状态已初始化:', initialState);
}

// 导出全局唯一的actions实例
export default window.__QIANKUN_ACTIONS__;
