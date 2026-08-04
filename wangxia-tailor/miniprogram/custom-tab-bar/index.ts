// 自定义 tabBar:4 个 tab + 中央凸起「下单」按钮(非 tab 页,navigateTo 进入)
// 各 tab 页需在 onShow 中调用 this.getTabBar().setActive(index) 同步高亮

Component({
  data: {
    active: 0,
    tabs: [
      { index: 0, path: '/pages/home/home', icon: 'wap-home-o', text: '首页' },
      { index: 1, path: '/pages/services/services', icon: 'apps-o', text: '案例价目' },
      { index: 2, path: '/pages/order-list/order-list', icon: 'orders-o', text: '订单' },
      { index: 3, path: '/pages/profile/profile', icon: 'user-o', text: '我的' },
    ],
  },

  methods: {
    setActive(index: number) {
      if (this.data.active !== index) this.setData({ active: index });
    },
    onTab(e: WechatMiniprogram.TouchEvent) {
      const { path, index } = e.currentTarget.dataset;
      if (this.data.active === index) return;
      wx.switchTab({ url: path });
    },
    onCreate() {
      wx.navigateTo({ url: '/pages/order-create/order-create' });
    },
  },
});
