// app.js
App({
  globalData: {
    // 后端 API 地址。
    // 本地开发：在微信开发者工具中勾选「不校验合法域名」即可使用 localhost。
    // 正式发布：需替换为已在小程序后台配置的 HTTPS 域名。
    baseUrl: 'http://localhost:8000',
    userInfo: null,        // 当前登录账号（家属/监护人）
    activePatient: null    // 当前选中的被陪诊人（老人）
  },

  onLaunch() {
    // 恢复本地缓存的登录用户与当前被陪诊人
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }
    const activePatient = wx.getStorageSync('activePatient');
    if (activePatient) {
      this.globalData.activePatient = activePatient;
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
    this.setActivePatient(null);
    wx.removeStorageSync('userInfo');
  },

  // 设置当前被陪诊人
  setActivePatient(patient) {
    this.globalData.activePatient = patient || null;
    if (patient) {
      wx.setStorageSync('activePatient', patient);
    } else {
      wx.removeStorageSync('activePatient');
    }
  },

  // 当前就医操作的对象：优先选中的被陪诊人，否则为登录账号本人
  getSubject() {
    return this.globalData.activePatient || this.globalData.userInfo || null;
  },

  getSubjectId() {
    const s = this.getSubject();
    return s ? s.id : null;
  },

  // 获取/生成一个稳定的设备标识，供未配置 AppID 的开发模式识别同一用户
  ensureMockId() {
    let mockId = wx.getStorageSync('mockId');
    if (!mockId) {
      mockId = 'dev_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
      wx.setStorageSync('mockId', mockId);
    }
    return mockId;
  },

  // 微信一键登录：wx.login 取 code，交给后端换 openid 并注册/登录
  wxLogin() {
    const api = require('./utils/api');
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (!res.code) {
            reject(new Error('未获取到登录凭证'));
            return;
          }
          api.wxLogin({ code: res.code, mock_id: this.ensureMockId() })
            .then((user) => {
              this.setUser(user);
              resolve(user);
            })
            .catch(reject);
        },
        fail: reject
      });
    });
  }
});
