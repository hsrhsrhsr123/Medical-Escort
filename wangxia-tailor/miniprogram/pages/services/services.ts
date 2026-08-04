import { api } from '../../utils/request';
import { CATEGORY_TEXT } from '../../utils/format';
import { CaseItem, Category, ServiceItem } from '../../utils/types';

interface ServiceGroup {
  category: Category;
  label: string;
  items: ServiceItem[];
}

Page({
  data: {
    seg: 'price' as 'price' | 'cases',
    groups: [] as ServiceGroup[],
    // 案例两列瀑布
    caseCols: [[], []] as CaseItem[][],
    loaded: false,
  },

  onShow() {
    const tb = (this as any).getTabBar && (this as any).getTabBar();
    if (tb) tb.setActive(1);
    // 首页「定制案例」入口通过 storage 指定进入案例区
    const seg = wx.getStorageSync('services-seg');
    if (seg) {
      wx.removeStorageSync('services-seg');
      if (seg === 'cases' || seg === 'price') this.setData({ seg });
    }
    this.load();
  },

  async load() {
    try {
      const [services, cases] = await Promise.all([api.getServices(), api.getCases()]);
      const order: Category[] = ['custom', 'alter', 'care'];
      const groups: ServiceGroup[] = order
        .map((c) => ({
          category: c,
          label: CATEGORY_TEXT[c],
          items: services.filter((s) => s.category === c),
        }))
        .filter((g) => g.items.length > 0);
      const caseCols: CaseItem[][] = [[], []];
      cases.forEach((c, i) => caseCols[i % 2].push(c));
      this.setData({ groups, caseCols, loaded: true });
    } catch (e) {
      console.warn('价目/案例加载失败', e);
    }
  },

  onSeg(e: WechatMiniprogram.TouchEvent) {
    this.setData({ seg: e.currentTarget.dataset.seg });
  },

  goCase(e: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/case-detail/case-detail?id=${e.currentTarget.dataset.id}` });
  },
});
