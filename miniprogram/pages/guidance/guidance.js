const { request } = require('../../utils/request')

Page({
  data: {
    steps: [],
    current: 0
  },

  async onLoad() {
    const saved = wx.getStorageSync('me_guidance_step')
    try {
      const steps = await request({ url: '/api/guidance/steps' })
      this.setData({
        steps,
        current: Math.min(saved || 0, steps.length - 1)
      })
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  onStepTap(e) {
    this.setData({ current: Number(e.currentTarget.dataset.index) })
  },

  onPrev() {
    if (this.data.current > 0) {
      this.setCurrent(this.data.current - 1)
    }
  },

  onNext() {
    const { current, steps } = this.data
    if (current < steps.length - 1) {
      this.setCurrent(current + 1)
    } else {
      wx.showModal({
        title: '就医流程完成 🎉',
        content: '全部步骤已完成!别忘了在「用药管理」里设置服药提醒。',
        confirmText: '设置提醒',
        cancelText: '返回',
        success(res) {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/medication/medication' })
          }
        }
      })
    }
  },

  setCurrent(index) {
    this.setData({ current: index })
    wx.setStorageSync('me_guidance_step', index)
  },

  /* 语音播报:朗读当前步骤的适老化提示文案 */
  onVoiceTap() {
    const step = this.data.steps[this.data.current]
    if (!step) return
    wx.showModal({
      title: '🔊 语音播报',
      content: step.voice,
      showCancel: false,
      confirmText: '好的'
    })
  }
})
