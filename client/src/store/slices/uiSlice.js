import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('ss_theme');
    if (saved) return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: getInitialTheme(),
    toasts: [],
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('ss_theme', state.theme);
      } catch {}
    },
    setTheme(state, action) {
      state.theme = action.payload;
      try {
        localStorage.setItem('ss_theme', action.payload);
      } catch {}
    },
    addToast(state, action) {
      const { id = Date.now() + Math.random(), type = 'success', message, duration = 4000 } = action.payload;
      state.toasts.push({ id, type, message, duration });
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleTheme, setTheme, addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;

// Helper thunk-like dispatchers
export const showToast = (type, message) => (dispatch) =>
  dispatch(addToast({ type, message }));
