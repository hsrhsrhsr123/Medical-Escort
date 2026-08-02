const { request } = require('../../utils/request')

Page({
  data: {
    symptoms: '',
    patients: [
      { key: 'self', name: '本人', emoji: '🙂', age: 68 },
      { key: 'father', name: '父亲', emoji: '👴', age: 72 },
      { key: 'mother', name: '母亲', emoji: '👵', age: 70 }
    ],
    activePatient: 0,
    quickTags: ['头晕', '胸闷心慌', '咳嗽发烧', '胃痛', '血压高', '血糖高', '腰腿疼', '看不清东西'],
    analyzing: false,
    result: null
  },

  onSymptomInput(e) {
    this.setData({ symptoms: e.detail.value })
  },

  onPatientTap(e) {
    this.setData({ activePatient: Number(e.currentTarget.dataset.index) })
  },

  onTagTap(e) {
    const tag = e.currentTarget.dataset.tag
    const cur = this.data.symptoms
    this.setData({ symptoms: cur ? cur + ',' + tag : tag })
  },

  async onAnalyze() {
    const symptoms = this.data.symptoms.trim()
    if (!symptoms) {
      wx.showToast({ title: '请先描述一下症状', icon: 'none' })
      return
    }
    const patient = this.data.patients[this.data.activePatient]
    this.setData({ analyzing: true, result: null })
    try {
      const result = await request({
        url: '/api/appointments/analyze-symptoms',
        method: 'POST',
        data: { user_id: 1, symptoms, patient }
      })
      this.setData({ result })
    } catch (err) {
      wx.showToast({ title: '分析失败,请重试', icon: 'none' })
    } finally {
      this.setData({ analyzing: false })
    }
  },

  onBookTap() {
    const dep = this.data.result && this.data.result.department
    wx.setStorageSync('me_pending_department', dep || '')
    wx.switchTab({ url: '/pages/appointment/appointment' })
  },

  onEmergencyCall() {
    wx.makePhoneCall({ phoneNumber: '120' })
  }
})
