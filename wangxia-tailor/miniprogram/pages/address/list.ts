import { api } from '../../utils/request';
import { Address } from '../../utils/types';

Page({
  data: {
    list: [] as Address[],
    loaded: false,
  },

  onShow() {
    this.load();
  },

  async load() {
    try {
      const list = await api.listAddresses();
      this.setData({ list, loaded: true });
    } catch (e) {
      console.warn('地址加载失败', e);
    }
  },

  goEdit(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: id ? `/pages/address/edit?id=${id}` : '/pages/address/edit' });
  },

  async setDefault(e: WechatMiniprogram.TouchEvent) {
    const id = Number(e.currentTarget.dataset.id);
    await api.saveAddress({ id, is_default: true });
    wx.showToast({ title: '已设为默认', icon: 'none' });
    this.load();
  },
});
