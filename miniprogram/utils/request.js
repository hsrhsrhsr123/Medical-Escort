// utils/request.js
// 统一的网络请求封装，基于 wx.request，返回 Promise。
const app = getApp();

function getBaseUrl() {
  // app 可能尚未初始化完成时的兜底
  return (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:8000';
}

/**
 * 通用请求
 * @param {Object} options
 * @param {string} options.url      接口路径，如 /api/users/
 * @param {string} [options.method] 请求方法，默认 GET
 * @param {Object} [options.data]   请求数据
 * @param {boolean} [options.loading] 是否显示加载提示，默认 true
 */
function request({ url, method = 'GET', data = {}, loading = true }) {
  if (loading) {
    wx.showLoading({ title: '加载中...', mask: true });
  }
  return new Promise((resolve, reject) => {
    wx.request({
      url: getBaseUrl() + url,
      method,
      data,
      header: { 'content-type': 'application/json' },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          const msg = (res.data && (res.data.detail || res.data.message)) || `请求失败(${res.statusCode})`;
          wx.showToast({ title: msg, icon: 'none' });
          reject(res.data || res);
        }
      },
      fail(err) {
        wx.showToast({ title: '网络异常，请稍后重试', icon: 'none' });
        reject(err);
      },
      complete() {
        if (loading) wx.hideLoading();
      }
    });
  });
}

module.exports = { request };
