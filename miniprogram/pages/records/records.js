const { request } = require('../../utils/request')

Page({
  data: {
    appointments: []
  },

  onShow() {
    this.fetchList()
  },

  async fetchList() {
    try {
      const appointments = await request({
        url: '/api/appointments/user/1/appointments'
      })
      this.setData({ appointments })
    } catch (err) {
      this.setData({ appointments: [] })
    }
  },

  onCancelTap(e) {
    const id = e.currentTarget.dataset.id
    const that = this
    wx.showModal({
      title: '取消预约',
      content: '确定要取消这个预约吗?',
      confirmText: '取消预约',
      cancelText: '再想想',
      confirmColor: '#F53F3F',
      async success(res) {
        if (!res.confirm) return
        try {
          await request({
            url: `/api/appointments/${id}/cancel`,
            method: 'PUT'
          })
          wx.showToast({ title: '已取消', icon: 'success' })
          that.fetchList()
        } catch (err) {
          wx.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    })
  },

  onGuidanceTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/guidance/guidance?appointmentId=' + id })
  },

  onGoBook() {
    wx.switchTab({ url: '/pages/appointment/appointment' })
  }
})
