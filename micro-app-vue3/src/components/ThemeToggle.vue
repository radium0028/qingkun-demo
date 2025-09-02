<template>
  <button 
    @click="handleThemeToggle"
    :style="buttonStyle"
    :title="`切换到${themes[currentTheme === 'light' ? 'dark' : 'light'].displayName}`"
    class="theme-toggle"
  >
    <span :style="iconStyle">
      {{ currentTheme === 'light' ? '🌙' : '☀️' }}
    </span>
    <span>{{ themes[currentTheme].displayName }}</span>
  </button>
</template>

<script setup>
import { ref, computed, onMounted, getCurrentInstance } from 'vue';
import { applyTheme, getCurrentTheme, themes } from '../utils/theme';

const currentTheme = ref(getCurrentTheme());
const instance = getCurrentInstance();

const buttonStyle = computed(() => ({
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
}));

const iconStyle = computed(() => ({
  fontSize: '16px'
}));

const handleThemeToggle = () => {
  const newTheme = currentTheme.value === 'light' ? 'dark' : 'light';
  currentTheme.value = newTheme;
  
  // 应用新主题
  applyTheme(newTheme);
  
  // 持久化到localStorage
  localStorage.setItem('global-theme', newTheme);
  
  // 更新qiankun全局状态
  if (instance?.appContext?.config?.globalProperties?.$actions) {
    instance.appContext.config.globalProperties.$actions.setGlobalState({ theme: newTheme });
  }
  
  // 通过事件总线通知其他应用
  if (instance?.appContext?.config?.globalProperties?.$eventBus && instance?.appContext?.config?.globalProperties?.$EVENTS) {
    const eventBus = instance.appContext.config.globalProperties.$eventBus;
    const EVENTS = instance.appContext.config.globalProperties.$EVENTS;
    
    eventBus.emit(EVENTS.THEME_CHANGE, {
      theme: newTheme,
      timestamp: Date.now()
    }, {
      source: 'vue3-app'
    });
  }
};

onMounted(() => {
  // 监听全局主题变化
  if (instance?.appContext?.config?.globalProperties?.$actions) {
    instance.appContext.config.globalProperties.$actions.onGlobalStateChange((state) => {
      if (state.theme && state.theme !== currentTheme.value) {
        currentTheme.value = state.theme;
        applyTheme(state.theme);
      }
    });
  }
  
  // 监听事件总线主题变化
  if (instance?.appContext?.config?.globalProperties?.$eventBus && instance?.appContext?.config?.globalProperties?.$EVENTS) {
    const eventBus = instance.appContext.config.globalProperties.$eventBus;
    const EVENTS = instance.appContext.config.globalProperties.$EVENTS;
    
    eventBus.on(EVENTS.THEME_CHANGE, (data) => {
      if (data.theme !== currentTheme.value) {
        currentTheme.value = data.theme;
        applyTheme(data.theme);
      }
    }, { appName: 'vue3-app' });
  }
  
  // 初始化主题
  applyTheme(currentTheme.value);
});
</script>

<style scoped>
.theme-toggle:hover {
  background-color: var(--theme-primary) !important;
  color: white !important;
  transform: translateY(-1px);
}
</style>