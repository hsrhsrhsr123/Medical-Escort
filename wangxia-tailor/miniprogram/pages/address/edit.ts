import { api } from '../../utils/request';
import { PHONE_RE } from '../../utils/format';
import { Address } from '../../utils/types';

Page({
  data: {
    id: 0,
    receiver: '',
    phone: '',
    region: [] as string[], // [省, 市, 区]
    detail: '',
    isDefault: false,
    saving: false,
  },

  async onLoad(query: Record<string, string>) {
    if (!query.id) return;
    const id = Number(query.id);
    try {
      const list = await api.listAddresses();
      const a = list.find((x) => x.id === id);
      if (!a) return;
      this.setData({
        id,
        receiver: a.receiver,
        phone: a.phone,
        region: [a.province, a.city, a.district],
        detail: a.detail,
        isDefault: a.is_default,
      });
    } catch (e) {
      console.warn('地址加载失败', e);
    }
  },

  onReceiver(e: WechatMiniprogram.Input) {
    this.setData({ receiver: e.detail.value });
  },

  onPhone(e: WechatMiniprogram.Input) {
    this.setData({ phone: e.detail.value });
  },

  onRegion(e: WechatMiniprogram.PickerChange) {
    this.setData({ region: e.detail.value as string[] });
  },

  onDetail(e: WechatMiniprogram.TextareaInput) {
    this.setData({ detail: e.detail.value });
  },

  onDefault(e: WechatMiniprogram.SwitchChange) {
    this.setData({ isDefault: e.detail.value });
  },

  async save() {
    if (this.data.saving) return;
    const d = this.data;
    if (!d.receiver.trim()) {
      wx.showToast({ title: '请填写收件人', icon: 'none' });
      return;
    }
    if (!PHONE_RE.test(d.phone.trim())) {
      wx.showToast({ title: '请填写正确的手机号', icon: 'none' });
      return;
    }
    if (d.region.length < 3 || !d.region[0]) {
      wx.showToast({ title: '请选择省市区', icon: 'none' });
      return;
    }
    if (!d.detail.trim()) {
      wx.showToast({ title: '请填写详细地址', icon: 'none' });
      return;
    }
    const payload: Partial<Address> = {
      receiver: d.receiver.trim(),
      phone: d.phone.trim(),
      province: d.region[0],
      city: d.region[1],
      district: d.region[2],
      detail: d.detail.trim(),
      is_default: d.isDefault,
    };
    if (d.id) payload.id = d.id;

    this.setData({ saving: true });
    try {
      await api.saveAddress(payload);
      wx.showToast({ title: '已保存', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 800);
    } finally {
      this.setData({ saving: false });
    }
  },

  remove() {
    if (!this.data.id) return;
    wx.showModal({
      title: '删除地址',
      content: '确定删除这条收货地址吗?',
      confirmColor: '#D75548',
      success: async (res) => {
        if (!res.confirm) return;
        await api.deleteAddress(this.data.id);
        wx.showToast({ title: '已删除', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 800);
      },
    });
  },
});
