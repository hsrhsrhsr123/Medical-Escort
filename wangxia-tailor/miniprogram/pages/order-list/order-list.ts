import { api } from '../../utils/request';
import { CATEGORY_SHORT, ORDER_TABS, formatDateTime, formatPrice } from '../../utils/format';
import { Order } from '../../utils/types';

interface OrderVM extends Order {
  categoryLabel: string;
  createdLabel: string;
  quoteLabel: string;
}

Page({
  data: {
    tabs: ORDER_TABS,
    activeKey: 'all',
    all: [] as OrderVM[],
    orders: [] as OrderVM[],
    loaded: false,
  },

  onLoad(query: Record<string, string>) {
    const tab = query.tab;
    if (tab && ORDER_TABS.some((t) => t.key === tab)) {
      this.setData({ activeKey: tab });
    }
  },

  onShow() {
    const tb = (this as any).getTabBar && (this as any).getTabBar();
    if (tb) tb.setActive(2);
    // switchTab 无法携带参数,「我的」页四宫格通过 storage 传目标 tab
    const flag = wx.getStorageSync('order-list-tab');
    if (flag) {
      wx.removeStorageSync('order-list-tab');
      if (ORDER_TABS.some((t) => t.key === flag)) this.setData({ activeKey: flag });
    }
    this.load();
  },

  async load() {
    try {
      const orders = await api.listOrders();
      const all = orders.map((o) => ({
        ...o,
        categoryLabel: CATEGORY_SHORT[o.category],
        createdLabel: formatDateTime(o.created_at),
        quoteLabel: formatPrice(o.quote_price),
      }));
      this.setData({ all, loaded: true });
      this.applyFilter();
    } catch (e) {
      console.warn('订单加载失败', e);
    }
  },

  applyFilter() {
    const tab = ORDER_TABS.find((t) => t.key === this.data.activeKey)!;
    const orders = tab.statuses.length
      ? this.data.all.filter((o) => tab.statuses.indexOf(o.status) >= 0)
      : this.data.all;
    this.setData({ orders });
  },

  onTab(e: WechatMiniprogram.TouchEvent) {
    this.setData({ activeKey: e.currentTarget.dataset.key });
    this.applyFilter();
  },

  goDetail(e: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${e.currentTarget.dataset.id}` });
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/order-create/order-create' });
  },
});
