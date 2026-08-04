import { api } from '../../utils/request';
import { Measurement } from '../../utils/types';

const FIELDS = [
  { key: 'height', label: '身高', unit: 'cm' },
  { key: 'weight', label: '体重', unit: 'kg' },
  { key: 'shoulder', label: '肩宽', unit: 'cm' },
  { key: 'bust', label: '胸围', unit: 'cm' },
  { key: 'waist', label: '腰围', unit: 'cm' },
  { key: 'hip', label: '臀围', unit: 'cm' },
  { key: 'sleeve', label: '袖长', unit: 'cm' },
  { key: 'pant_length', label: '裤长', unit: 'cm' },
];

Page({
  data: {
    id: 0,
    fields: FIELDS,
    label: '',
    values: {} as Record<string, string>,
    remark: '',
    isDefault: false,
    saving: false,
  },

  async onLoad(query: Record<string, string>) {
    if (!query.id) return;
    const id = Number(query.id);
    try {
      const list = await api.listMeasurements();
      const m = list.find((x) => x.id === id);
      if (!m) return;
      const values: Record<string, string> = {};
      FIELDS.forEach((f) => {
        const v = (m as any)[f.key];
        values[f.key] = v === null || v === undefined ? '' : String(v);
      });
      this.setData({
        id,
        label: m.label,
        values,
        remark: m.remark || '',
        isDefault: m.is_default,
      });
    } catch (e) {
      console.warn('档案加载失败', e);
    }
  },

  onLabel(e: WechatMiniprogram.Input) {
    this.setData({ label: e.detail.value });
  },

  onField(e: WechatMiniprogram.Input) {
    const field = e.currentTarget.dataset.field as string;
    this.setData({ [`values.${field}`]: e.detail.value });
  },

  onRemark(e: WechatMiniprogram.TextareaInput) {
    this.setData({ remark: e.detail.value });
  },

  onDefault(e: WechatMiniprogram.SwitchChange) {
    this.setData({ isDefault: e.detail.value });
  },

  async save() {
    if (this.data.saving) return;
    if (!this.data.label.trim()) {
      wx.showToast({ title: '请填写档案名称,如"本人-西装"', icon: 'none' });
      return;
    }
    const payload: Partial<Measurement> = {
      label: this.data.label.trim(),
      remark: this.data.remark.trim(),
      is_default: this.data.isDefault,
    };
    for (const f of FIELDS) {
      const v = this.data.values[f.key];
      if (v !== undefined && String(v).trim() !== '') {
        const num = Number(v);
        if (isNaN(num) || num <= 0) {
          wx.showToast({ title: `${f.label}请填写有效数字`, icon: 'none' });
          return;
        }
        (payload as any)[f.key] = num;
      } else {
        (payload as any)[f.key] = null;
      }
    }
    if (this.data.id) payload.id = this.data.id;

    this.setData({ saving: true });
    try {
      await api.saveMeasurement(payload);
      wx.showToast({ title: '已保存', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 800);
    } finally {
      this.setData({ saving: false });
    }
  },

  remove() {
    if (!this.data.id) return;
    wx.showModal({
      title: '删除档案',
      content: '确定删除这条尺寸档案吗?',
      confirmColor: '#D75548',
      success: async (res) => {
        if (!res.confirm) return;
        await api.deleteMeasurement(this.data.id);
        wx.showToast({ title: '已删除', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 800);
      },
    });
  },
});
