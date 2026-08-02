const { request } = require('../../utils/request')

const PERIODS = [
  { key: '08:00', name: '早上 8:00', emoji: '☀️' },
  { key: '12:00', name: '中午 12:00', emoji: '🌤️' },
  { key: '18:00', name: '晚上 18:00', emoji: '🌙' },
  { key: '21:00', name: '睡前 21:00', emoji: '🛏️' }
]

Page({
  data: {
    medications: [],
    schedule: [],
    taken: {},
    remindOn: true
  },

  async onLoad() {
    this.setData({
      taken: wx.getStorageSync('me_taken_' + this.todayKey()) || {},
      remindOn: wx.getStorageSync('me_remind_on') !== false
    })
    try {
      const medications = await request({
        url: '/api/medications/user/1/medications'
      })
      const schedule = PERIODS.map(p => Object.assign({}, p, {
        items: medications.filter(m => m.times.indexOf(p.key) !== -1)
      })).filter(p => p.items.length)
      this.setData({ medications, schedule })
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  todayKey() {
    const d = new Date()
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
  },

  onTakenTap(e) {
    const { period, id } = e.currentTarget.dataset
    const key = period + '_' + id
    const taken = Object.assign({}, this.data.taken)
    taken[key] = !taken[key]
    this.setData({ taken })
    wx.setStorageSync('me_taken_' + this.todayKey(), taken)
    if (taken[key]) {
      wx.showToast({ title: '已记录服药 ✓', icon: 'none' })
    }
  },

  onRemindToggle(e) {
    const remindOn = e.detail.value
    this.setData({ remindOn })
    wx.setStorageSync('me_remind_on', remindOn)
    wx.showToast({
      title: remindOn ? '用药提醒已开启' : '用药提醒已关闭',
      icon: 'none'
    })
  }
})
