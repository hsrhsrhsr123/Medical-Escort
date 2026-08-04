import { api } from '../../utils/request';
import { CATEGORY_TEXT } from '../../utils/format';
import { CaseItem } from '../../utils/types';

Page({
  data: {
    item: null as CaseItem | null,
    categoryLabel: '',
  },

  async onLoad(query: Record<string, string>) {
    try {
      const item = await api.getCaseDetail(Number(query.id));
      this.setData({ item, categoryLabel: CATEGORY_TEXT[item.category] });
      wx.setNavigationBarTitle({ title: item.title });
    } catch (e) {
      console.warn('案例加载失败', e);
    }
  },

  goCreate() {
    if (!this.data.item) return;
    wx.navigateTo({
      url: `/pages/order-create/order-create?category=${this.data.item.category}`,
    });
  },
});
