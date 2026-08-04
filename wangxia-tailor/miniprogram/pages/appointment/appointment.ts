import { api } from '../../utils/request';
import { addDays, formatDate, pad, PHONE_RE, WEEKDAYS, CATEGORY_TEXT } from '../../utils/format';
import { Appointment, Slot, User } from '../../utils/types';

// 订阅消息模板 ID 占位:需在微信公众平台(mp.weixin.qq.com)
// 「订阅消息」中申请"预约到店提醒"类模板后替换为真实 ID
const REMIND_TMPL_ID = 'TMPL_PLACEHOLDER_REPLACE_ME';

Page({
  data: {
    days: [] as { date: string; week: string; day: string }[],
    dayIndex: 0,
    slots: [] as Slot[],
    slotIndex: -1,
    categories: [
      { key: 'custom', label: '服装定制' },
      { key: 'alter', label: '改衣修补' },
      { key: 'care', label: '服装护理' },
    ],
    category: 'custom',
    name: '',
    phone: '',
    submitting: false,
    // 提交成功后进入成功页态
    success: null as (Appointment & { categoryLabel: string; week: string }) | null,
  },

  onLoad() {
    const today = new Date();
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(today, i);
      days.push({
        date: formatDate(d),
        week: i === 0 ? '今天' : WEEKDAYS[d.getDay()],
        day: `${d.getMonth() + 1}.${pad(d.getDate())}`,
      });
    }
    const user: User | null = wx.getStorageSync('user') || null;
    this.setData({
      days,
      name: user ? user.nickname : '',
      phone: user ? user.phone : '',
    });
    this.loadSlots();
  },

  async loadSlots() {
    const date = this.data.days[this.data.dayIndex].date;
    try {
      const slots = await api.getSlots(date);
      this.setData({ slots, slotIndex: -1 });
    } catch (e) {
      console.warn('时段加载失败', e);
    }
  },

  onPickDay(e: WechatMiniprogram.TouchEvent) {
    const idx = Number(e.currentTarget.dataset.index);
    if (idx === this.data.dayIndex) return;
    this.setData({ dayIndex: idx });
    this.loadSlots();
  },

  onPickSlot(e: WechatMiniprogram.TouchEvent) {
    const idx = Number(e.currentTarget.dataset.index);
    if (this.data.slots[idx].full) {
      wx.showToast({ title: '该时段已约满', icon: 'none' });
      return;
    }
    this.setData({ slotIndex: idx });
  },

  onCategory(e: WechatMiniprogram.TouchEvent) {
    this.setData({ category: e.currentTarget.dataset.key });
  },

  onName(e: WechatMiniprogram.Input) {
    this.setData({ name: e.detail.value });
  },

  onPhone(e: WechatMiniprogram.Input) {
    this.setData({ phone: e.detail.value });
  },

  async submit() {
    if (this.data.submitting) return;
    const d = this.data;
    if (d.slotIndex < 0) {
      wx.showToast({ title: '请选择到店时段', icon: 'none' });
      return;
    }
    if (!d.name.trim()) {
      wx.showToast({ title: '请填写姓名', icon: 'none' });
      return;
    }
    if (!PHONE_RE.test(d.phone.trim())) {
      wx.showToast({ title: '请填写正确的手机号', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    try {
      const appt = await api.createAppointment({
        date: d.days[d.dayIndex].date,
        time_slot: d.slots[d.slotIndex].time_slot,
        category: d.category,
        name: d.name.trim(),
        phone: d.phone.trim(),
      });
      this.setData({
        success: {
          ...appt,
          categoryLabel: CATEGORY_TEXT[appt.category],
          week: d.days[d.dayIndex].week,
        },
        submitting: false,
      });
    } catch (e) {
      this.setData({ submitting: false });
    }
  },

  // 订阅到店提醒(接口桩):模板 ID 为占位值,替换后即为正式功能
  subscribeRemind() {
    wx.requestSubscribeMessage({
      tmplIds: [REMIND_TMPL_ID],
      complete: (res: any) => {
        console.log('requestSubscribeMessage 结果', res);
        wx.showToast({ title: '已发起订阅(模板 ID 为占位)', icon: 'none' });
      },
    });
  },

  goMyAppointments() {
    wx.navigateTo({ url: '/pages/appointment-list/appointment-list' });
  },

  goHome() {
    wx.switchTab({ url: '/pages/home/home' });
  },
});
