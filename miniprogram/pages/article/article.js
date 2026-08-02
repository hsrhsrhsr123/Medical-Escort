const { ARTICLES } = require('../../utils/mock')

Page({
  data: {
    article: null,
    liked: false,
    collected: false
  },

  onLoad(options) {
    const article = ARTICLES.find(a => String(a.id) === String(options.id))
    if (!article) {
      wx.showToast({ title: '内容不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 800)
      return
    }
    const likedSet = wx.getStorageSync('me_liked') || {}
    const collectedSet = wx.getStorageSync('me_collected') || {}
    this.setData({
      article,
      liked: !!likedSet[article.id],
      collected: !!collectedSet[article.id]
    })
  },

  onLikeTap() {
    const liked = !this.data.liked
    const set = wx.getStorageSync('me_liked') || {}
    set[this.data.article.id] = liked
    wx.setStorageSync('me_liked', set)
    this.setData({ liked })
  },

  onCollectTap() {
    const collected = !this.data.collected
    const set = wx.getStorageSync('me_collected') || {}
    set[this.data.article.id] = collected
    wx.setStorageSync('me_collected', set)
    this.setData({ collected })
    wx.showToast({ title: collected ? '已收藏' : '已取消收藏', icon: 'none' })
  },

  onShareAppMessage() {
    const a = this.data.article
    return {
      title: a ? a.title : '医路陪诊',
      path: a ? '/pages/article/article?id=' + a.id : '/pages/index/index'
    }
  }
})
