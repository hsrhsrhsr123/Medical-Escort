import { api } from './utils/request';
import { User } from './utils/types';

App({
  globalData: {
    user: null as User | null,
  },

  onLaunch() {
    const cached = wx.getStorageSync('user');
    if (cached) this.globalData.user = cached;
    this.login();
  },

  async login() {
    try {
      const res = await api.wxLogin();
      this.globalData.user = res.user;
      wx.setStorageSync('token', res.token);
      wx.setStorageSync('user', res.user);
    } catch (e) {
      console.warn('登录失败', e);
    }
  },
});
