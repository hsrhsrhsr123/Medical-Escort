// app.js
App({
  globalData: {
    // 后端 API 地址。
    // 本地开发：在微信开发者工具中勾选「不校验合法域名」即可使用 localhost。
    // 正式发布：需替换为已在小程序后台配置的 HTTPS 域名。
    baseUrl: 'http://localhost:8000',
    userInfo: null
  },

  onLaunch() {
    // 恢复本地缓存的登录用户
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }
  },

  // 保存当前登录用户（注册/登录后调用）
  setUser(userInfo) {
    this.globalData.userInfo = userInfo;
    wx.setStorageSync('userInfo', userInfo);
  },

  // 退出登录
  clearUser() {
    this.globalData.userInfo = null;
    wx.removeStorageSync('userInfo');
  }
});
