import { Category, OrderStatus, ApptStatus } from './types';

export const CATEGORY_TEXT: Record<Category, string> = {
  custom: '服装定制',
  alter: '改衣修补',
  care: '服装护理',
};

export const CATEGORY_SHORT: Record<Category, string> = {
  custom: '定制',
  alter: '改衣',
  care: '护理',
};

export const STATUS_TEXT: Record<OrderStatus, string> = {
  pending: '待确认',
  quoted: '已报价',
  confirmed: '已确认',
  processing: '制作中',
  ready: '待取衣',
  shipped: '已寄出',
  done: '已完成',
  canceled: '已取消',
};

export const STATUS_DESC: Record<OrderStatus, string> = {
  pending: '店主会尽快确认需求并报价',
  quoted: '店主已报价,请确认后开始制作',
  confirmed: '已确认报价,即将开始制作',
  processing: '衣物制作/处理中,请耐心等待',
  ready: '衣物已完成,可到店取衣',
  shipped: '衣物已交顺丰寄出,请注意查收',
  done: '订单已完成,感谢惠顾',
  canceled: '订单已取消',
};

export const APPT_STATUS_TEXT: Record<ApptStatus, string> = {
  booked: '已预约',
  done: '已完成',
  canceled: '已取消',
};

// 订单列表 tab 分组(与订单状态的映射关系)
export const ORDER_TABS = [
  { key: 'all', label: '全部', statuses: [] as string[] },
  { key: 'pending', label: '待确认', statuses: ['pending', 'quoted'] },
  { key: 'processing', label: '进行中', statuses: ['confirmed', 'processing'] },
  { key: 'ready', label: '待取衣', statuses: ['ready', 'shipped'] },
  { key: 'done', label: '已完成', statuses: ['done'] },
];

export const PHONE_RE = /^1[3-9]\d{9}$/;

export const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function pad(n: number): string {
  return n < 10 ? '0' + n : '' + n;
}

export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatDateTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso.replace(/-/g, '/').replace('T', ' ').split('.')[0]);
  if (isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function addDays(base: Date, days: number): Date {
  const d = new Date(base.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

export function formatPrice(v: number | null | undefined): string {
  if (v === null || v === undefined) return '';
  return '¥' + (Math.round(v * 100) / 100);
}

// 尺寸档案摘要,如 "身高170 / 胸围96 / 腰围78"
export function measurementSummary(m: Record<string, any>): string {
  const parts: string[] = [];
  if (m.height) parts.push(`身高${m.height}`);
  if (m.bust) parts.push(`胸围${m.bust}`);
  if (m.waist) parts.push(`腰围${m.waist}`);
  if (!parts.length && m.weight) parts.push(`体重${m.weight}kg`);
  return parts.join(' / ') || '暂未填写具体尺寸';
}
