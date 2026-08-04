import { api } from '../../utils/request';
import {
  CATEGORY_TEXT, STATUS_TEXT, STATUS_DESC, formatDateTime, formatPrice,
} from '../../utils/format';
import { Order, OrderStatus } from '../../utils/types';

const SIZE_LABELS: Record<string, string> = {
  height: '身高', weight: '体重', shoulder: '肩宽', bust: '胸围',
  waist: '腰围', hip: '臀围', sleeve: '袖长', pant_length: '裤长',
};

Page({
  data: {
    id: 0,
    order: null as Order | null,
    statusLabel: '',
    statusDesc: '',
    categoryLabel: '',
    quoteLabel: '',
    createdLabel: '',
    sizeRows: [] as { label: string; value: string }[],
    sizeIsAppointment: false,
    logs: [] as { label: string; note: string; time: string }[],
    canCancel: false,
    canConfirm: false,
    acting: false,
  },

  onLoad(query: Record<string, string>) {
    this.setData({ id: Number(query.id) });
  },

  onShow() {
    if (this.data.id) this.load();
  },

  async load() {
    try {
      const order = await api.getOrder(this.data.id);
      const snap = order.measurement_snapshot;
      const sizeRows: { label: string; value: string }[] = [];
      let sizeIsAppointment = false;
      if (snap) {
        if (snap.mode === 'appointment') {
          sizeIsAppointment = true;
        } else {
          if (snap.label) sizeRows.push({ label: '档案', value: String(snap.label) });
          Object.keys(SIZE_LABELS).forEach((k) => {
            if (snap[k]) {
              const unit = k === 'weight' ? 'kg' : 'cm';
              sizeRows.push({ label: SIZE_LABELS[k], value: `${snap[k]} ${unit}` });
            }
          });
        }
      }
      const logs = order.status_logs
        .slice()
        .reverse()
        .map((l) => ({
          label: STATUS_TEXT[l.to_status as OrderStatus] || l.to_status,
          note: l.note,
          time: formatDateTime(l.created_at),
        }));
      this.setData({
        order,
        statusLabel: STATUS_TEXT[order.status],
        statusDesc: STATUS_DESC[order.status],
        categoryLabel: CATEGORY_TEXT[order.category],
        quoteLabel: formatPrice(order.quote_price),
        createdLabel: formatDateTime(order.created_at),
        sizeRows,
        sizeIsAppointment,
        logs,
        canCancel: order.status === 'pending' || order.status === 'quoted',
        canConfirm: order.status === 'quoted',
      });
    } catch (e) {
      console.warn('订单加载失败', e);
    }
  },

  previewImage(e: WechatMiniprogram.TouchEvent) {
    if (!this.data.order) return;
    wx.previewImage({
      current: e.currentTarget.dataset.url,
      urls: this.data.order.images,
    });
  },

  copyOrderNo() {
    if (!this.data.order) return;
    wx.setClipboardData({ data: this.data.order.order_no });
  },

  async confirm() {
    if (this.data.acting) return;
    this.setData({ acting: true });
    try {
      await api.confirmOrder(this.data.id);
      wx.showToast({ title: '已确认,开始制作', icon: 'none' });
      await this.load();
    } finally {
      this.setData({ acting: false });
    }
  },

  cancel() {
    if (this.data.acting) return;
    wx.showModal({
      title: '取消订单',
      content: '确定要取消这个订单吗?',
      confirmColor: '#D75548',
      success: async (res) => {
        if (!res.confirm) return;
        this.setData({ acting: true });
        try {
          await api.cancelOrder(this.data.id);
          wx.showToast({ title: '订单已取消', icon: 'none' });
          await this.load();
        } finally {
          this.setData({ acting: false });
        }
      },
    });
  },
});
