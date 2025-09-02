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

<script>
import { applyTheme, getCurrentTheme, themes } from '../utils/theme';

export default {
  name: 'ThemeToggle',
  data() {
    return {
      currentTheme: getCurrentTheme(),
      themes
    };
  },
  computed: {
    buttonStyle() {
      return {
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
    },
    iconStyle() {
      return {
        fontSize: '16px'
      };
    }
  },
  mounted() {
    // 监听全局主题变化
    if (this.$actions) {
      this.$actions.onGlobalStateChange((state) => {
        if (state.theme && state.theme !== this.currentTheme) {
          this.currentTheme = state.theme;
          applyTheme(state.theme);
        }
      });
    }
    
    // 监听事件总线主题变化
    if (this.$eventBus && this.$EVENTS) {
      this.$eventBus.on(this.$EVENTS.THEME_CHANGE, (data) => {
        if (data.theme !== this.currentTheme) {
          this.currentTheme = data.theme;
          applyTheme(data.theme);
        }
      }, { appName: 'vue2-app' });
    }
    
    // 初始化主题
    applyTheme(this.currentTheme);
  },
  methods: {
    handleThemeToggle() {
      const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
      this.currentTheme = newTheme;
      
      // 应用新主题
      applyTheme(newTheme);
      
      // 持久化到localStorage
      localStorage.setItem('global-theme', newTheme);
      
      // 更新qiankun全局状态
      if (this.$actions) {
        this.$actions.setGlobalState({ theme: newTheme });
      }
      
      // 通过事件总线通知其他应用
      if (this.$eventBus && this.$EVENTS) {
        this.$eventBus.emit(this.$EVENTS.THEME_CHANGE, {
          theme: newTheme,
          timestamp: Date.now()
        }, {
          source: 'vue2-app'
        });
      }
    }
  }
};
</script>

<style scoped>
.theme-toggle:hover {
  background-color: var(--theme-primary) !important;
  color: white !important;
  transform: translateY(-1px);
}
</style>