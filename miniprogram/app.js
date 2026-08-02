App({
  globalData: {
    // 后端 FastAPI 服务地址。本地调试时保持默认,
    // 并在微信开发者工具中勾选「不校验合法域名」。
    // 留空字符串则完全使用内置模拟数据(离线演示模式)。
    apiBase: 'http://127.0.0.1:8000',
    // 当前用户(演示用,正式版应走 wx.login 换取)
    user: null
  },

  onLaunch() {
    const user = wx.getStorageSync('me_user')
    if (user) {
      this.globalData.user = user
    }
  },

  // 保存/更新健康档案
  saveUser(user) {
    this.globalData.user = user
    wx.setStorageSync('me_user', user)
  }
})
