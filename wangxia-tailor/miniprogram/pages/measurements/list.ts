import { api } from '../../utils/request';
import { measurementSummary } from '../../utils/format';
import { Measurement } from '../../utils/types';

Page({
  data: {
    list: [] as (Measurement & { summary: string })[],
    loaded: false,
  },

  onShow() {
    this.load();
  },

  async load() {
    try {
      const list = await api.listMeasurements();
      this.setData({
        list: list.map((m) => ({ ...m, summary: measurementSummary(m) })),
        loaded: true,
      });
    } catch (e) {
      console.warn('尺寸档案加载失败', e);
    }
  },

  goEdit(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: id ? `/pages/measurements/edit?id=${id}` : '/pages/measurements/edit' });
  },

  async setDefault(e: WechatMiniprogram.TouchEvent) {
    const id = Number(e.currentTarget.dataset.id);
    await api.saveMeasurement({ id, is_default: true });
    wx.showToast({ title: '已设为默认', icon: 'none' });
    this.load();
  },
});
