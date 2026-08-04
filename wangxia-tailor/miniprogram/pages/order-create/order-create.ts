import { api } from '../../utils/request';
import { addDays, formatDate, measurementSummary } from '../../utils/format';
import { Address, Category, Measurement, OrderCreatePayload, SizeMode } from '../../utils/types';

const MANUAL_FIELDS = [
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
    categories: [
      { key: 'custom', label: '服装定制' },
      { key: 'alter', label: '改衣修补' },
      { key: 'care', label: '服装护理' },
    ],
    category: 'custom' as Category,

    images: [] as string[],

    sizeMode: 'profile' as SizeMode,
    measurements: [] as (Measurement & { summary: string })[],
    measurementNames: [] as string[],
    measurementIndex: -1,
    manualFields: MANUAL_FIELDS,
    manual: {} as Record<string, string>,

    remark: '',
    remarkPlaceholder: '例:西装收腰 2cm,袖长改到手腕骨;或说明面料、款式偏好',

    expectDate: '',
    minDate: '',

    pickupType: 'store' as 'store' | 'express',
    addresses: [] as Address[],
    addressIndex: -1,

    submitting: false,
  },

  onLoad(query: Record<string, string>) {
    const category = query.category;
    if (category === 'custom' || category === 'alter' || category === 'care') {
      this.setData({ category });
    }
    // 期望完成时间最早为 3 天后
    this.setData({ minDate: formatDate(addDays(new Date(), 3)) });
  },

  onShow() {
    // 每次进入都刷新档案/地址(可能刚从新建页面回来)
    this.loadOptions();
  },

  async loadOptions() {
    try {
      const [ms, addrs] = await Promise.all([api.listMeasurements(), api.listAddresses()]);
      const measurements = ms.map((m) => ({ ...m, summary: measurementSummary(m) }));
      let { measurementIndex, addressIndex } = this.data;
      // 首次进入默认选中默认档案/默认地址
      if (measurementIndex < 0 || measurementIndex >= measurements.length) {
        measurementIndex = measurements.findIndex((m) => m.is_default);
        if (measurementIndex < 0 && measurements.length) measurementIndex = 0;
      }
      if (addressIndex < 0 || addressIndex >= addrs.length) {
        addressIndex = addrs.findIndex((a) => a.is_default);
        if (addressIndex < 0 && addrs.length) addressIndex = 0;
      }
      this.setData({
        measurements,
        measurementNames: measurements.map((m) => `${m.label}(${m.summary})`),
        measurementIndex,
        addresses: addrs,
        addressIndex,
        sizeMode: measurements.length ? this.data.sizeMode : (this.data.sizeMode === 'profile' ? 'manual' : this.data.sizeMode),
      });
    } catch (e) {
      console.warn('加载档案/地址失败', e);
    }
  },

  onCategory(e: WechatMiniprogram.TouchEvent) {
    this.setData({ category: e.currentTarget.dataset.key });
  },

  // 空事件处理:catchtap 阻止选中态区域内的点击冒泡到 radio-row
  noop() {},

  // ---- 照片:wx.chooseMedia,最多 9 张 ----
  chooseImage() {
    const left = 9 - this.data.images.length;
    if (left <= 0) {
      wx.showToast({ title: '最多上传 9 张照片', icon: 'none' });
      return;
    }
    wx.chooseMedia({
      count: left,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const paths = res.tempFiles.map((f) => f.tempFilePath);
        this.setData({ images: this.data.images.concat(paths).slice(0, 9) });
      },
    });
  },

  removeImage(e: WechatMiniprogram.TouchEvent) {
    const idx = e.currentTarget.dataset.index;
    const images = this.data.images.slice();
    images.splice(idx, 1);
    this.setData({ images });
  },

  previewImage(e: WechatMiniprogram.TouchEvent) {
    wx.previewImage({
      current: e.currentTarget.dataset.url,
      urls: this.data.images,
    });
  },

  // ---- 尺寸信息 ----
  onSizeMode(e: WechatMiniprogram.TouchEvent) {
    this.setData({ sizeMode: e.currentTarget.dataset.mode });
  },

  onPickMeasurement(e: WechatMiniprogram.PickerChange) {
    this.setData({ measurementIndex: Number(e.detail.value) });
  },

  goNewMeasurement() {
    wx.navigateTo({ url: '/pages/measurements/edit' });
  },

  onManualInput(e: WechatMiniprogram.Input) {
    const field = e.currentTarget.dataset.field as string;
    this.setData({ [`manual.${field}`]: e.detail.value });
  },

  onRemark(e: WechatMiniprogram.TextareaInput) {
    this.setData({ remark: e.detail.value });
  },

  onDateChange(e: WechatMiniprogram.PickerChange) {
    this.setData({ expectDate: e.detail.value as string });
  },

  onPickup(e: WechatMiniprogram.TouchEvent) {
    this.setData({ pickupType: e.currentTarget.dataset.type });
  },

  onPickAddress(e: WechatMiniprogram.PickerChange) {
    this.setData({ addressIndex: Number(e.detail.value) });
  },

  goNewAddress() {
    wx.navigateTo({ url: '/pages/address/edit' });
  },

  // ---- 校验 + 提交 ----
  validate(): string | null {
    const d = this.data;
    if (d.category !== 'custom' && d.images.length < 1) {
      return '改衣/护理请至少上传 1 张衣物照片';
    }
    const needSize = d.category === 'custom' || d.category === 'alter';
    if (needSize) {
      if (d.sizeMode === 'profile') {
        if (d.measurementIndex < 0 || !d.measurements[d.measurementIndex]) {
          return '请选择尺寸档案,或改用其他方式';
        }
      } else if (d.sizeMode === 'manual') {
        const filled = Object.keys(d.manual).some((k) => String(d.manual[k]).trim() !== '');
        if (!filled) return '请至少填写一项尺寸,或选择预约量体';
        for (const k of Object.keys(d.manual)) {
          const v = String(d.manual[k]).trim();
          if (v !== '' && (isNaN(Number(v)) || Number(v) <= 0)) {
            return '尺寸请填写有效数字';
          }
        }
      }
    }
    if (!d.expectDate) return '请选择期望完成时间';
    if (d.pickupType === 'express') {
      if (d.addressIndex < 0 || !d.addresses[d.addressIndex]) return '寄回方式请选择收货地址';
    }
    return null;
  },

  async submit() {
    if (this.data.submitting) return;
    const err = this.validate();
    if (err) {
      wx.showToast({ title: err, icon: 'none' });
      return;
    }
    const d = this.data;
    const needSize = d.category === 'custom' || d.category === 'alter';

    let manual: Record<string, number> | null = null;
    if (needSize && d.sizeMode === 'manual') {
      manual = {};
      Object.keys(d.manual).forEach((k) => {
        const v = String(d.manual[k]).trim();
        if (v !== '') manual![k] = Number(v);
      });
    }

    const payload: OrderCreatePayload = {
      category: d.category,
      images: d.images,
      size_mode: needSize ? d.sizeMode : 'none',
      measurement_id:
        needSize && d.sizeMode === 'profile' ? d.measurements[d.measurementIndex].id : null,
      manual,
      remark: d.remark.trim(),
      expect_date: d.expectDate,
      pickup_type: d.pickupType,
      address_id: d.pickupType === 'express' ? d.addresses[d.addressIndex].id : null,
    };

    this.setData({ submitting: true });
    try {
      const order = await api.createOrder(payload);
      const withAppt = needSize && d.sizeMode === 'appointment';
      wx.showToast({
        title: withAppt ? '下单成功,稍后与您确认量体时间' : '下单成功',
        icon: 'none',
        duration: 1500,
      });
      setTimeout(() => {
        wx.redirectTo({ url: `/pages/order-detail/order-detail?id=${order.id}` });
      }, 1500);
    } catch (e) {
      this.setData({ submitting: false });
    }
  },
});
