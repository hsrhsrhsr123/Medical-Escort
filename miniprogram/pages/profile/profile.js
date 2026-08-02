const { request } = require('../../utils/request')

Page({
  data: {
    form: {
      name: '',
      age: '',
      gender: '男',
      phone: '',
      chronic: '',
      allergies: '',
      emergencyName: '',
      emergencyPhone: ''
    },
    saving: false
  },

  onLoad() {
    const app = getApp()
    if (app.globalData.user) {
      this.setData({ form: Object.assign({}, this.data.form, app.globalData.user) })
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ ['form.' + field]: e.detail.value })
  },

  onGenderTap(e) {
    this.setData({ 'form.gender': e.currentTarget.dataset.value })
  },

  async onSave() {
    const { form } = this.data
    if (!form.name.trim()) {
      wx.showToast({ title: '请填写姓名', icon: 'none' })
      return
    }
    if (form.phone && !/^1\d{10}$/.test(form.phone)) {
      wx.showToast({ title: '手机号格式不正确', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    // 本地保存(演示模式);后端可用时同步创建用户
    getApp().saveUser(form)
    try {
      await request({
        url: '/api/users/',
        method: 'POST',
        data: {
          name: form.name,
          phone: form.phone,
          age: Number(form.age) || null,
          gender: form.gender,
          chronic_diseases: form.chronic,
          allergies: form.allergies,
          emergency_contact_name: form.emergencyName,
          emergency_contact_phone: form.emergencyPhone
        }
      })
    } catch (err) {
      // 后端不可用时仅本地保存,不影响使用
    }
    this.setData({ saving: false })
    wx.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => wx.navigateBack(), 800)
  }
})
