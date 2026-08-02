/**
 * 网络请求封装。
 *
 * 策略:
 * 1. AI 症状分析、用户档案 → 优先请求 FastAPI 后端(这是后端真正的价值:GPT-4 分析),
 *    后端返回的字段会被归一化成小程序统一的数据结构;
 *    请求失败(后端未启动/无网络)时自动降级到本地规则分析。
 * 2. 医院列表、号源、预约记录 → 直接使用本地演示数据(utils/mock.js),
 *    后端这部分目前也是模拟数据,待对接真实医院系统后再切换。
 */
const { mockApi, URGENCY_LABEL } = require('./mock')

// 这些接口直接走本地演示数据,不请求后端
const LOCAL_FIRST = [
  /^\/api\/appointments\/hospitals/,
  /^\/api\/appointments\/$/,
  /^\/api\/appointments\/[^/]+\/cancel$/,
  /^\/api\/appointments\/user\//,
  /^\/api\/guidance\//,
  /^\/api\/medications\//
]

/* 把后端返回归一化成小程序使用的数据结构 */
function normalize(url, data) {
  if (url === '/api/appointments/analyze-symptoms' && data && data.recommended_department) {
    const urgency = data.urgency || 'normal'
    const u = URGENCY_LABEL[urgency] || URGENCY_LABEL.normal
    return {
      department: data.recommended_department,
      urgency,
      urgencyText: u.text,
      urgencyTag: u.tag,
      confidence: data.confidence || 0.9,
      advices: [u.advice].concat(data.advice ? [data.advice] : []),
      disclaimer: '以上建议由 AI 分析生成,仅供参考,不能替代医生诊断。紧急情况请立即拨打 120。'
    }
  }
  return data
}

function request(options) {
  const app = getApp()
  const base = (app && app.globalData && app.globalData.apiBase) || ''
  const localFirst = LOCAL_FIRST.some(re => re.test(options.url))

  return new Promise((resolve, reject) => {
    const fallback = () => {
      const mocked = mockApi(options)
      if (mocked !== undefined) {
        resolve(mocked)
      } else {
        reject(new Error('接口不可用: ' + options.url))
      }
    }

    if (!base || localFirst) {
      fallback()
      return
    }

    wx.request({
      url: base + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      timeout: 4000,
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(normalize(options.url, res.data))
        } else {
          fallback()
        }
      },
      fail: fallback
    })
  })
}

module.exports = { request }
