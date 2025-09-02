import Vue from 'vue';
import Vuex from 'vuex';

Vue.use(Vuex);

const store = new Vuex.Store({
  state: {
    // 用户基础信息
    user: null,
    
    // Vue2微应用特有的状态
    preferences: {
      theme: 'light',
      language: 'zh-CN',
    },
    
    // 应用状态
    isLoading: false,
    
    // 消息列表
    messages: [],
  },

  getters: {
    isLoggedIn: (state) => !!state.user,
    userName: (state) => state.user?.name || 'Guest',
    userRole: (state) => state.user?.role || 'user',
  },

  mutations: {
    SET_USER(state, userData) {
      state.user = userData;
    },
    CLEAR_USER(state) {
      state.user = null;
      state.messages = [];
    },
    UPDATE_PREFERENCES(state, newPrefs) {
      state.preferences = { ...state.preferences, ...newPrefs };
    },
    ADD_MESSAGE(state, message) {
      state.messages.unshift({
        id: Date.now(),
        content: message,
        timestamp: new Date().toLocaleString(),
        from: 'vue2-app'
      });
      // 限制消息数量
      if (state.messages.length > 10) {
        state.messages = state.messages.slice(0, 10);
      }
    },
    SET_LOADING(state, loading) {
      state.isLoading = loading;
    }
  },

  actions: {
    // 设置用户信息（通过事件总线同步）
    setUser({ commit }, userData) {
      commit('SET_USER', userData);
      console.log('[Vue2 Store] 用户状态更新:', userData);
    },

    // 清空用户信息
    clearUser({ commit }) {
      commit('CLEAR_USER');
      console.log('[Vue2 Store] 用户状态已清空');
    },

    // 更新用户偏好设置
    updatePreferences({ commit, state }, newPrefs) {
      commit('UPDATE_PREFERENCES', newPrefs);
      
      // 可以选择性地将重要偏好同步到全局事件总线
      if (window.__GLOBAL_EVENT_BUS__) {
        window.__GLOBAL_EVENT_BUS__.emit('config:update', {
          app: 'vue2-app',
          preferences: state.preferences
        }, { source: 'vue2-store' });
      }
    },

    // 添加消息
    addMessage({ commit }, message) {
      commit('ADD_MESSAGE', message);
    },

    // 发送消息到主应用（通过事件总线）
    sendMessage({ dispatch }, content) {
      const message = {
        content,
        from: 'Vue2 App',
        timestamp: Date.now()
      };
      
      // 添加到本地消息列表
      dispatch('addMessage', `发送: ${content}`);
      
      // 通过事件总线发送到其他应用
      if (window.__GLOBAL_EVENT_BUS__) {
        // 发送MESSAGE_SEND事件（用于其他微应用接收）
        window.__GLOBAL_EVENT_BUS__.emit('message:send', message, {
          source: 'vue2-app'
        });
        
        // 同时发送MESSAGE_RECEIVE事件（用于主应用显示）
        window.__GLOBAL_EVENT_BUS__.emit('message:receive', message, {
          source: 'vue2-app'
        });
      }
    },

    // 设置加载状态
    setLoading({ commit }, loading) {
      commit('SET_LOADING', loading);
    },

    // 从事件总线同步状态
    syncFromEventBus({ dispatch }, eventData) {
      console.log('[Vue2 Store] 从事件总线同步状态:', eventData);
      
      // 根据不同的事件类型处理状态
      switch(eventData.type) {
        case 'user:login':
          dispatch('setUser', eventData.data);
          break;
        case 'user:logout':
          dispatch('clearUser');
          break;
        case 'message:receive':
          dispatch('addMessage', `接收: ${eventData.data.content}`);
          break;
      }
    }
  },
});

export default store;