const { ARTICLES } = require('../../utils/mock')

const CATEGORIES = ['推荐', '就医攻略', '健康科普', '慢病管理']

Page({
  data: {
    categories: CATEGORIES,
    activeCategory: 0,
    leftColumn: [],
    rightColumn: [],
    banners: [
      { id: 1, cover: 0, emoji: '🧭', title: 'AI 智能导诊', desc: '说出症状,帮你找对科室' },
      { id: 2, cover: 1, emoji: '👨‍👩‍👧', title: '子女远程协助', desc: '异地也能帮爸妈挂号缴费' },
      { id: 3, cover: 4, emoji: '🔔', title: '用药提醒', desc: '按时吃药,家人更放心' }
    ],
    entries: [
      { icon: '🧭', name: '智能导诊', url: '/pages/guide/guide', tab: true },
      { icon: '📅', name: '预约挂号', url: '/pages/appointment/appointment', tab: true },
      { icon: '🗺️', name: '就医指导', url: '/pages/guidance/guidance' },
      { icon: '💊', name: '用药提醒', url: '/pages/medication/medication' },
      { icon: '📋', name: '健康档案', url: '/pages/profile/profile' },
      { icon: '🎫', name: '我的预约', url: '/pages/records/records' },
      { icon: '👨‍👩‍👧', name: '家人协助', url: '/pages/mine/mine', tab: true },
      { icon: '🚨', name: '紧急求助', action: 'emergency' }
    ]
  },

  onLoad() {
    this.renderFeed()
  },

  onPullDownRefresh() {
    this.renderFeed()
    wx.stopPullDownRefresh()
  },

  /* 按类别过滤并做双列瀑布流分配 */
  renderFeed() {
    const category = CATEGORIES[this.data.activeCategory]
    const list = ARTICLES.filter(
      a => category === '推荐' || a.category === category
    )
    const left = []
    const right = []
    let lh = 0
    let rh = 0
    list.forEach(a => {
      if (lh <= rh) {
        left.push(a)
        lh += a.height
      } else {
        right.push(a)
        rh += a.height
      }
    })
    this.setData({ leftColumn: left, rightColumn: right })
  },

  onCategoryTap(e) {
    this.setData({ activeCategory: Number(e.currentTarget.dataset.index) }, () => {
      this.renderFeed()
    })
  },

  onSearchTap() {
    wx.switchTab({ url: '/pages/appointment/appointment' })
  },

  onEntryTap(e) {
    const { url, tab, action } = e.currentTarget.dataset
    if (action === 'emergency') {
      wx.showModal({
        title: '紧急求助',
        content: '如遇突发疾病等紧急情况,请立即拨打 120 急救电话。',
        confirmText: '拨打 120',
        success(res) {
          if (res.confirm) {
            wx.makePhoneCall({ phoneNumber: '120' })
          }
        }
      })
      return
    }
    if (tab) {
      wx.switchTab({ url })
    } else {
      wx.navigateTo({ url })
    }
  },

  onBannerTap(e) {
    const id = e.currentTarget.dataset.id
    if (id === 1) {
      wx.switchTab({ url: '/pages/guide/guide' })
    } else if (id === 2) {
      wx.switchTab({ url: '/pages/mine/mine' })
    } else {
      wx.navigateTo({ url: '/pages/medication/medication' })
    }
  },

  onArticleTap(e) {
    wx.navigateTo({
      url: '/pages/article/article?id=' + e.currentTarget.dataset.id
    })
  }
})
