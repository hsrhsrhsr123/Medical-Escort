const { request } = require('../../utils/request')

const DEPARTMENT_FILTERS = ['全部', '心血管内科', '呼吸内科', '消化内科', '神经内科', '内分泌科', '骨科', '眼科', '全科门诊', '中医内科']

Page({
  data: {
    keyword: '',
    filters: DEPARTMENT_FILTERS,
    activeFilter: 0,
    hospitals: [],
    loading: false
  },

  onShow() {
    // 从智能导诊跳转过来时,自动按推荐科室筛选
    const pending = wx.getStorageSync('me_pending_department')
    if (pending) {
      wx.removeStorageSync('me_pending_department')
      const idx = DEPARTMENT_FILTERS.indexOf(pending)
      this.setData({ activeFilter: idx > -1 ? idx : 0, keyword: idx > -1 ? '' : pending })
    }
    this.fetchHospitals()
  },

  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearchConfirm() {
    this.fetchHospitals()
  },

  onFilterTap(e) {
    this.setData({ activeFilter: Number(e.currentTarget.dataset.index) }, () => {
      this.fetchHospitals()
    })
  },

  async fetchHospitals() {
    const department = this.data.activeFilter === 0 ? '' : this.data.filters[this.data.activeFilter]
    this.setData({ loading: true })
    try {
      const hospitals = await request({
        url: '/api/appointments/hospitals',
        data: { department, keyword: this.data.keyword.trim() }
      })
      this.setData({ hospitals })
    } catch (err) {
      this.setData({ hospitals: [] })
    } finally {
      this.setData({ loading: false })
    }
  },

  onHospitalTap(e) {
    const { id } = e.currentTarget.dataset
    const department = this.data.activeFilter === 0 ? '' : this.data.filters[this.data.activeFilter]
    wx.navigateTo({
      url: `/pages/hospital/hospital?id=${id}&department=${department}`
    })
  }
})
