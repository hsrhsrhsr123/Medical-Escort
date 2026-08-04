import { api } from '../../utils/request';
import { APPT_STATUS_TEXT, CATEGORY_TEXT } from '../../utils/format';
import { Appointment } from '../../utils/types';

interface ApptVM extends Appointment {
  categoryLabel: string;
  statusLabel: string;
}

Page({
  data: {
    list: [] as ApptVM[],
    loaded: false,
  },

  onShow() {
    this.load();
  },

  async load() {
    try {
      const list = await api.listAppointments();
      this.setData({
        list: list.map((a) => ({
          ...a,
          categoryLabel: CATEGORY_TEXT[a.category],
          statusLabel: APPT_STATUS_TEXT[a.status],
        })),
        loaded: true,
      });
    } catch (e) {
      console.warn('预约加载失败', e);
    }
  },

  cancel(e: WechatMiniprogram.TouchEvent) {
    const id = Number(e.currentTarget.dataset.id);
    wx.showModal({
      title: '取消预约',
      content: '确定取消这条量体预约吗?',
      confirmColor: '#D75548',
      success: async (res) => {
        if (!res.confirm) return;
        await api.cancelAppointment(id);
        wx.showToast({ title: '已取消', icon: 'none' });
        this.load();
      },
    });
  },

  goCreate() {
    wx.navigateTo({ url: '/pages/appointment/appointment' });
  },
});
