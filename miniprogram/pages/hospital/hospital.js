const { request } = require('../../utils/request')
const { HOSPITALS } = require('../../utils/mock')

Page({
  data: {
    hospital: null,
    activeDepartment: '',
    days: [],
    activeDay: 0,
    activeSlot: -1,
    submitting: false
  },

  async onLoad(options) {
    const hospital = HOSPITALS.find(h => h.id === options.id) || HOSPITALS[0]
    let activeDepartment = ''
    if (options.department && hospital.departments.indexOf(options.department) !== -1) {
      activeDepartment = options.department
    }
    this.setData({ hospital, activeDepartment })
    wx.setNavigationBarTitle({ title: hospital.name })

    try {
      const days = await request({
        url: `/api/appointments/hospitals/${hospital.id}/slots`
      })
      this.setData({ days })
    } catch (err) {
      wx.showToast({ title: '号源加载失败', icon: 'none' })
    }
  },

  onDepartmentTap(e) {
    this.setData({ activeDepartment: e.currentTarget.dataset.name })
  },

  onDayTap(e) {
    this.setData({ activeDay: Number(e.currentTarget.dataset.index), activeSlot: -1 })
  },

  onSlotTap(e) {
    this.setData({ activeSlot: Number(e.currentTarget.dataset.index) })
  },

  async onSubmit() {
    const { hospital, activeDepartment, days, activeDay, activeSlot, submitting } = this.data
    if (submitting) return
    if (!activeDepartment) {
      wx.showToast({ title: '请先选择科室', icon: 'none' })
      return
    }
    if (activeSlot === -1) {
      wx.showToast({ title: '请选择就诊时段', icon: 'none' })
      return
    }
    const day = days[activeDay]
    const slot = day.slots[activeSlot]
    this.setData({ submitting: true })
    try {
      await request({
        url: '/api/appointments/',
        method: 'POST',
        data: {
          user_id: 1,
          hospital_id: hospital.id,
          hospital_name: hospital.name,
          hospital_address: hospital.address,
          department: activeDepartment,
          date: day.date,
          dateLabel: `${day.label} ${day.week}`,
          period: slot.period,
          time: slot.time
        }
      })
      wx.showModal({
        title: '预约成功 🎉',
        content: `${hospital.name}\n${activeDepartment}\n${day.label} ${day.week} ${slot.period} ${slot.time}`,
        confirmText: '查看预约',
        cancelText: '返回首页',
        success(res) {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/records/records' })
          } else {
            wx.switchTab({ url: '/pages/index/index' })
          }
        }
      })
    } catch (err) {
      wx.showToast({ title: '预约失败,请重试', icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  }
})
