import { api } from '../../utils/request';
import { ORDER_TABS } from '../../utils/format';
import { User } from '../../utils/types';

// 门店电话(与首页一致,正式上线前替换)
const STORE_PHONE = '02588888888';

Page({
  data: {
    user: null as User | null,
    nickname: '',
    avatar: '',
    dirty: false, // 头像/昵称有未保存的修改
    counts: { pending: 0, processing: 0, ready: 0, done: 0 },
    saving: false,
  },

  onShow() {
    const tb = (this as any).getTabBar && (this as any).getTabBar();
    if (tb) tb.setActive(3);
    this.load();
  },

  async load() {
    try {
      const [user, orders] = await Promise.all([api.getMe(), api.listOrders()]);
      const counts = { pending: 0, processing: 0, ready: 0, done: 0 };
      for (const o of orders) {
        for (const tab of ORDER_TABS) {
          if (tab.key !== 'all' && tab.statuses.indexOf(o.status) >= 0) {
            (counts as any)[tab.key] += 1;
          }
        }
      }
      this.setData({
        user,
        nickname: this.data.dirty ? this.data.nickname : user.nickname,
        avatar: this.data.dirty ? this.data.avatar : user.avatar,
        counts,
      });
    } catch (e) {
      console.warn('用户数据加载失败', e);
    }
  },

  // 合规方式获取头像:button open-type="chooseAvatar"
  onChooseAvatar(e: WechatMiniprogram.CustomEvent<{ avatarUrl: string }>) {
    this.setData({ avatar: e.detail.avatarUrl, dirty: true });
  },

  // 合规方式获取昵称:input type="nickname"
  onNickname(e: WechatMiniprogram.Input) {
    const v = e.detail.value;
    if (v !== (this.data.user ? this.data.user.nickname : '')) {
      this.setData({ nickname: v, dirty: true });
    } else {
      this.setData({ nickname: v });
    }
  },

  async saveProfile() {
    if (this.data.saving) return;
    if (!this.data.nickname.trim()) {
      wx.showToast({ title: '昵称不能为空', icon: 'none' });
      return;
    }
    this.setData({ saving: true });
    try {
      const user = await api.updateProfile({
        nickname: this.data.nickname.trim(),
        avatar: this.data.avatar,
      });
      wx.setStorageSync('user', user);
      const app = getApp<any>();
      if (app && app.globalData) app.globalData.user = user;
      this.setData({ user, dirty: false });
      wx.showToast({ title: '已保存', icon: 'success' });
    } finally {
      this.setData({ saving: false });
    }
  },

  goOrders(e: WechatMiniprogram.TouchEvent) {
    const tab = e.currentTarget.dataset.tab;
    wx.setStorageSync('order-list-tab', tab);
    wx.switchTab({ url: '/pages/order-list/order-list' });
  },

  goMeasurements() {
    wx.navigateTo({ url: '/pages/measurements/list' });
  },

  goAddresses() {
    wx.navigateTo({ url: '/pages/address/list' });
  },

  goAppointments() {
    wx.navigateTo({ url: '/pages/appointment-list/appointment-list' });
  },

  callStore() {
    wx.makePhoneCall({ phoneNumber: STORE_PHONE });
  },

  comingSoon() {
    wx.showToast({ title: '敬请期待', icon: 'none' });
  },

  about() {
    wx.showModal({
      title: '关于王霞制衣',
      content: '南京王霞制衣,专注服装定制、改衣修补与服装护理。一针一线,量体裁衣。(占位文案,可修改)',
      showCancel: false,
      confirmText: '知道了',
      confirmColor: '#175E54',
    });
  },
});
