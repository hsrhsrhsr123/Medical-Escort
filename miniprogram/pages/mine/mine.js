Page({
  data: {
    user: null,
    stats: { appointments: 0, collected: 0, family: 2 },
    family: [
      { name: '大女儿', emoji: '👩', role: '紧急联系人', phone: '139****0000' },
      { name: '小儿子', emoji: '👨', role: '可远程协助', phone: '138****0000' }
    ],
    menus: [
      { icon: '🎫', name: '我的预约', desc: '查看和管理挂号记录', url: '/pages/records/records' },
      { icon: '📋', name: '健康档案', desc: '病史、过敏史、紧急联系人', url: '/pages/profile/profile' },
      { icon: '💊', name: '用药管理', desc: '服药计划与提醒', url: '/pages/medication/medication' },
      { icon: '🗺️', name: '就医流程指导', desc: '一步一步教您看病', url: '/pages/guidance/guidance' }
    ]
  },

  onShow() {
    const app = getApp()
    const collectedSet = wx.getStorageSync('me_collected') || {}
    const appointments = (wx.getStorageSync('me_appointments') || [])
      .filter(a => a.status === 'confirmed').length
    const collected = Object.keys(collectedSet).filter(k => collectedSet[k]).length
    this.setData({
      user: app.globalData.user,
      'stats.appointments': appointments,
      'stats.collected': collected
    })
  },

  onProfileTap() {
    wx.navigateTo({ url: '/pages/profile/profile' })
  },

  onMenuTap(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.url })
  },

  onFamilyTap() {
    wx.showToast({ title: '家人绑定功能开发中', icon: 'none' })
  },

  onAboutTap() {
    wx.showModal({
      title: '关于医路陪诊',
      content: '帮助在大城市打拼的子女,让远在家乡的父母独立、顺利地完成就医全流程。\n\n本小程序提供的建议仅供参考,不能替代专业医生诊断。紧急情况请拨打 120。',
      showCancel: false,
      confirmText: '我知道了'
    })
  }
})
