import { api } from '../../utils/request';
import { STATUS_TEXT, STATUS_DESC } from '../../utils/format';
import { CaseItem, Order, OrderStatus } from '../../utils/types';

// 门店信息(占位:正式上线前替换为真实地址/电话/坐标)
const STORE = {
  name: '王霞制衣(南京店)',
  address: '南京市秦淮区太平南路 88 号 1F(占位地址)',
  phone: '02588888888',
  latitude: 32.0603,
  longitude: 118.7969,
};

Page({
  data: {
    store: STORE,
    // slogan 占位文案,可由店主随时修改
    slogan: '一针一线 · 量体裁衣',
    services: [
      { key: 'custom', name: '服装定制', desc: '衬衫 / 西装 / 旗袍', icon: 'gem-o' },
      { key: 'alter', name: '改衣修补', desc: '改长短 / 收放身型', icon: 'edit' },
      { key: 'care', name: '服装护理', desc: '精细面料养护', icon: 'flower-o' },
    ],
    grid: [
      { key: 'appointment', name: '量体预约', icon: 'calendar-o' },
      { key: 'cases', name: '定制案例', icon: 'photo-o' },
      { key: 'measure', name: '尺寸档案', icon: 'notes-o' },
      { key: 'promo', name: '优惠活动', icon: 'gift-o' },
    ],
    cases: [] as CaseItem[],
    currentOrder: null as (Order & { statusLabel: string; statusDesc: string }) | null,
    loaded: false,
  },

  onShow() {
    const tb = (this as any).getTabBar && (this as any).getTabBar();
    if (tb) tb.setActive(0);
    this.load();
  },

  async load() {
    try {
      const [cases, orders] = await Promise.all([api.getCases(), api.listOrders()]);
      const current = orders.find(
        (o) => o.status !== 'done' && o.status !== 'canceled'
      );
      this.setData({
        cases: cases.slice(0, 5),
        currentOrder: current
          ? {
              ...current,
              statusLabel: STATUS_TEXT[current.status as OrderStatus],
              statusDesc: STATUS_DESC[current.status as OrderStatus],
            }
          : null,
        loaded: true,
      });
    } catch (e) {
      console.warn('首页数据加载失败', e);
    }
  },

  goAppointment() {
    wx.navigateTo({ url: '/pages/appointment/appointment' });
  },

  goCreate(e: WechatMiniprogram.TouchEvent) {
    const category = e.currentTarget.dataset.category;
    wx.navigateTo({ url: `/pages/order-create/order-create?category=${category}` });
  },

  onGrid(e: WechatMiniprogram.TouchEvent) {
    const key = e.currentTarget.dataset.key;
    if (key === 'appointment') {
      wx.navigateTo({ url: '/pages/appointment/appointment' });
    } else if (key === 'cases') {
      wx.setStorageSync('services-seg', 'cases');
      wx.switchTab({ url: '/pages/services/services' });
    } else if (key === 'measure') {
      wx.navigateTo({ url: '/pages/measurements/list' });
    } else {
      wx.showToast({ title: '敬请期待', icon: 'none' });
    }
  },

  goMoreCases() {
    wx.setStorageSync('services-seg', 'cases');
    wx.switchTab({ url: '/pages/services/services' });
  },

  goCase(e: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/case-detail/case-detail?id=${e.currentTarget.dataset.id}` });
  },

  goCurrentOrder() {
    if (this.data.currentOrder) {
      wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${this.data.currentOrder.id}` });
    }
  },

  goOrderCreate() {
    wx.navigateTo({ url: '/pages/order-create/order-create' });
  },

  callStore() {
    wx.makePhoneCall({ phoneNumber: STORE.phone });
  },

  openMap() {
    wx.openLocation({
      latitude: STORE.latitude,
      longitude: STORE.longitude,
      name: STORE.name,
      address: STORE.address,
    });
  },
});
