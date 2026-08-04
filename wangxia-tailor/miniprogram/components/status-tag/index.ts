import { STATUS_TEXT } from '../../utils/format';
import { OrderStatus } from '../../utils/types';

// 订单状态标签,颜色分组:进行中(绿)/ 待动作(金)/ 结束(灰)
Component({
  properties: {
    status: {
      type: String,
      value: '',
      observer(this: any, v: string) {
        this.update(v);
      },
    },
  },
  data: {
    text: '',
    theme: 'grey',
  },
  lifetimes: {
    attached(this: any) {
      this.update(this.properties.status);
    },
  },
  methods: {
    update(v: string) {
      const text = STATUS_TEXT[v as OrderStatus] || v;
      let theme = 'grey';
      if (v === 'pending' || v === 'quoted' || v === 'ready' || v === 'shipped') theme = 'gold';
      else if (v === 'confirmed' || v === 'processing') theme = 'green';
      else if (v === 'canceled') theme = 'muted';
      this.setData({ text, theme });
    },
  },
});
