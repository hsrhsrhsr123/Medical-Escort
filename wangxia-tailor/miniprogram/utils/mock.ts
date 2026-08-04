// ============================================================
// Mock 数据层:USE_MOCK = true 时,api.* 全部走这里的假实现。
// 函数签名、返回结构与后端接口(docs/api.md)完全一致,
// 后期把 request.ts 顶部 USE_MOCK 改为 false 即可切换真实后端。
// 数据保存在内存中,小程序一次会话内(不重新编译)全流程状态连贯。
// ============================================================

import {
  Address, Appointment, CaseItem, Measurement, Order, OrderCreatePayload,
  ServiceItem, Slot, User, OrderStatus,
} from './types';
import { addDays, formatDate, pad } from './format';

const DELAY = 300; // 模拟网络延迟 ms

function delay<T>(data: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), DELAY);
  });
}

function fail(msg: string): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject({ code: 400, msg }), DELAY);
  });
}

function nowIso(offsetDays = 0, hour = 10): string {
  const d = addDays(new Date(), offsetDays);
  return `${formatDate(d)} ${pad(hour)}:00`;
}

// ---------------- 基础数据 ----------------

const user: User = {
  id: 1,
  nickname: '测试用户',
  avatar: '',
  phone: '13800001234',
};

let measurementId = 3;
const measurements: Measurement[] = [
  {
    id: 1, label: '本人-西装', height: 170, weight: 62, shoulder: 44, bust: 96,
    waist: 78, hip: 98, sleeve: 58, pant_length: 100, remark: '习惯合身偏修身', is_default: true,
  },
  {
    id: 2, label: '母亲-旗袍', height: 158, weight: 55, shoulder: 39, bust: 88,
    waist: 72, hip: 92, sleeve: 52, pant_length: null, remark: '', is_default: false,
  },
];

let addressId = 2;
const addresses: Address[] = [
  {
    id: 1, receiver: '张女士', phone: '13800001234', province: '江苏省', city: '南京市',
    district: '秦淮区', detail: '太平南路 88 号 XX 大厦 6 楼 601', is_default: true,
  },
];

const services: ServiceItem[] = [
  { id: 1, category: 'custom', name: '衬衫定制', base_price: 680, price_note: '含量体与一次试穿修改,面料另议' },
  { id: 2, category: 'custom', name: '西装定制', base_price: 2680, price_note: '半麻衬工艺起,含两次试穿修改' },
  { id: 3, category: 'custom', name: '旗袍定制', base_price: 1980, price_note: '真丝面料另计,含手工盘扣' },
  { id: 4, category: 'alter', name: '裤长修改', base_price: 40, price_note: '普通面料;卷边/暗缝价格不同' },
  { id: 5, category: 'alter', name: '收腰改身', base_price: 120, price_note: '西装/大衣类,视工艺复杂度报价' },
  { id: 6, category: 'care', name: '高端护理', base_price: 99, price_note: '真丝/羊绒/皮草等精细面料养护' },
];

const cases: CaseItem[] = [
  {
    id: 1, title: '深灰全麻衬西装定制', cover: '', cover_color: '#41525C',
    images: ['', '', ''], image_colors: ['#41525C', '#5B6C76', '#2E3B44'],
    description: '客人用于商务场合的深灰条纹三件套。全麻衬工艺,肩线手工归拔,腰身收顺;两次试穿微调后袖长精确到手腕骨。',
    category: 'custom',
  },
  {
    id: 2, title: '妈妈的真丝旗袍', cover: '', cover_color: '#7C4A45',
    images: ['', ''], image_colors: ['#7C4A45', '#9C6B60'],
    description: '女儿为母亲六十岁生日定制的酒红真丝旗袍。手工盘扣、滚边,量体三次确保端庄合身。',
    category: 'custom',
  },
  {
    id: 3, title: '大衣改身:老款翻新', cover: '', cover_color: '#6B705C',
    images: ['', '', ''], image_colors: ['#6B705C', '#8A8F7A', '#4F543F'],
    description: '十年前的羊绒大衣,肩宽收 2cm、整体收腰改成当下的利落轮廓,旧衣焕新。',
    category: 'alter',
  },
];

// ---------------- 订单 ----------------

let orderSeq = 4;
const orders: Order[] = [
  {
    id: 3,
    order_no: 'WX250726' + '3301',
    category: 'custom',
    status: 'quoted',
    images: [],
    measurement_snapshot: { label: '本人-西装', height: 170, bust: 96, waist: 78, shoulder: 44, sleeve: 58 },
    remark: '深灰西装两件套,商务场合穿,收腰 2cm',
    quote_price: 2680,
    pay_status: 'unpaid',
    expect_date: formatDate(addDays(new Date(), 20)),
    pickup_type: 'store',
    address_snapshot: null,
    created_at: nowIso(-9, 10),
    status_logs: [
      { from_status: null, to_status: 'pending', note: '订单创建', created_at: nowIso(-9, 10) },
      { from_status: 'pending', to_status: 'quoted', note: '店主报价 ¥2680', created_at: nowIso(-8, 15) },
    ],
  },
  {
    id: 2,
    order_no: 'WX250718' + '1188',
    category: 'alter',
    status: 'processing',
    images: [],
    measurement_snapshot: { mode: 'appointment' },
    remark: '西装袖长改短 2cm,裤脚改到鞋面',
    quote_price: 160,
    pay_status: 'unpaid',
    expect_date: formatDate(addDays(new Date(), 3)),
    pickup_type: 'express',
    address_snapshot: addresses[0],
    created_at: nowIso(-17, 14),
    status_logs: [
      { from_status: null, to_status: 'pending', note: '订单创建', created_at: nowIso(-17, 14) },
      { from_status: 'pending', to_status: 'quoted', note: '店主报价 ¥160', created_at: nowIso(-16, 11) },
      { from_status: 'quoted', to_status: 'confirmed', note: '用户确认报价', created_at: nowIso(-16, 12) },
      { from_status: 'confirmed', to_status: 'processing', note: '开始修改', created_at: nowIso(-15, 9) },
    ],
  },
  {
    id: 1,
    order_no: 'WX250706' + '0522',
    category: 'care',
    status: 'done',
    images: [],
    measurement_snapshot: null,
    remark: '羊绒大衣冬储前护理',
    quote_price: 99,
    pay_status: 'offline_paid',
    expect_date: formatDate(addDays(new Date(), -22)),
    pickup_type: 'store',
    address_snapshot: null,
    created_at: nowIso(-30, 16),
    status_logs: [
      { from_status: null, to_status: 'pending', note: '订单创建', created_at: nowIso(-30, 16) },
      { from_status: 'pending', to_status: 'quoted', note: '店主报价 ¥99', created_at: nowIso(-30, 17) },
      { from_status: 'quoted', to_status: 'confirmed', note: '用户确认报价', created_at: nowIso(-29, 9) },
      { from_status: 'confirmed', to_status: 'processing', note: '开始护理', created_at: nowIso(-28, 9) },
      { from_status: 'processing', to_status: 'ready', note: '护理完成,可到店取衣', created_at: nowIso(-24, 15) },
      { from_status: 'ready', to_status: 'done', note: '已取衣,订单完成', created_at: nowIso(-22, 18) },
    ],
  },
];

// ---------------- 预约 ----------------

const SLOT_LIST = [
  '10:00-11:00', '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00',
  '15:00-16:00', '16:00-17:00', '17:00-18:00', '18:00-19:00',
];

let appointmentId = 2;
const appointments: Appointment[] = [
  {
    id: 1, date: formatDate(addDays(new Date(), 2)), time_slot: '15:00-16:00',
    category: 'custom', name: '张女士', phone: '13800001234',
    status: 'booked', created_at: nowIso(-1, 20),
  },
];

// ---------------- 假接口实现 ----------------

export function wxLogin(): Promise<{ token: string; user: User }> {
  return delay({ token: 'mock-token-' + user.id, user });
}

export function getMe(): Promise<User> {
  return delay(user);
}

export function updateProfile(data: { nickname?: string; avatar?: string }): Promise<User> {
  if (data.nickname !== undefined) user.nickname = data.nickname;
  if (data.avatar !== undefined) user.avatar = data.avatar;
  return delay(user);
}

export function listMeasurements(): Promise<Measurement[]> {
  return delay(measurements);
}

export function saveMeasurement(data: Partial<Measurement>): Promise<Measurement> {
  if (data.is_default) measurements.forEach((m) => (m.is_default = false));
  if (data.id) {
    const idx = measurements.findIndex((m) => m.id === data.id);
    if (idx < 0) return fail('尺寸档案不存在');
    measurements[idx] = { ...measurements[idx], ...data } as Measurement;
    return delay(measurements[idx]);
  }
  const item = {
    id: measurementId++, label: '', height: null, weight: null, shoulder: null,
    bust: null, waist: null, hip: null, sleeve: null, pant_length: null,
    remark: '', is_default: false, ...data,
  } as Measurement;
  measurements.unshift(item);
  return delay(item);
}

export function deleteMeasurement(id: number): Promise<null> {
  const idx = measurements.findIndex((m) => m.id === id);
  if (idx >= 0) measurements.splice(idx, 1);
  return delay(null);
}

export function listAddresses(): Promise<Address[]> {
  return delay(addresses);
}

export function saveAddress(data: Partial<Address>): Promise<Address> {
  if (data.is_default) addresses.forEach((a) => (a.is_default = false));
  if (data.id) {
    const idx = addresses.findIndex((a) => a.id === data.id);
    if (idx < 0) return fail('地址不存在');
    addresses[idx] = { ...addresses[idx], ...data } as Address;
    return delay(addresses[idx]);
  }
  const item = {
    id: addressId++, receiver: '', phone: '', province: '', city: '',
    district: '', detail: '', is_default: false, ...data,
  } as Address;
  addresses.unshift(item);
  return delay(item);
}

export function deleteAddress(id: number): Promise<null> {
  const idx = addresses.findIndex((a) => a.id === id);
  if (idx >= 0) addresses.splice(idx, 1);
  return delay(null);
}

export function getServices(category?: string): Promise<ServiceItem[]> {
  const list = category ? services.filter((s) => s.category === category) : services;
  return delay(list);
}

export function getCases(): Promise<CaseItem[]> {
  return delay(cases);
}

export function getCaseDetail(id: number): Promise<CaseItem> {
  const item = cases.find((c) => c.id === Number(id));
  return item ? delay(item) : fail('案例不存在');
}

export function createOrder(payload: OrderCreatePayload): Promise<Order> {
  const d = new Date();
  const orderNo =
    'WX' +
    String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) +
    String(Math.floor(1000 + Math.random() * 9000));

  let snapshot: Record<string, any> | null = null;
  if (payload.size_mode === 'profile' && payload.measurement_id) {
    const m = measurements.find((x) => x.id === payload.measurement_id);
    if (!m) return fail('所选尺寸档案不存在');
    snapshot = { ...m };
  } else if (payload.size_mode === 'manual') {
    snapshot = payload.manual || {};
  } else if (payload.size_mode === 'appointment') {
    snapshot = { mode: 'appointment' };
  }

  let addrSnapshot: Address | null = null;
  if (payload.pickup_type === 'express') {
    const a = addresses.find((x) => x.id === payload.address_id);
    if (!a) return fail('请选择收货地址');
    addrSnapshot = { ...a };
  }

  const order: Order = {
    id: orderSeq++,
    order_no: orderNo,
    category: payload.category,
    status: 'pending',
    images: payload.images,
    measurement_snapshot: snapshot,
    remark: payload.remark,
    quote_price: null,
    pay_status: 'unpaid',
    expect_date: payload.expect_date,
    pickup_type: payload.pickup_type,
    address_snapshot: addrSnapshot,
    created_at: nowIso(0, new Date().getHours()),
    status_logs: [
      { from_status: null, to_status: 'pending', note: '订单创建', created_at: nowIso(0, new Date().getHours()) },
    ],
  };
  orders.unshift(order);
  return delay(order);
}

export function listOrders(status?: string): Promise<Order[]> {
  let list = orders;
  if (status) {
    const set = status.split(',');
    list = orders.filter((o) => set.indexOf(o.status) >= 0);
  }
  return delay(list);
}

export function getOrder(id: number): Promise<Order> {
  const item = orders.find((o) => o.id === Number(id));
  return item ? delay(item) : fail('订单不存在');
}

function pushStatus(order: Order, to: OrderStatus, note: string) {
  order.status_logs.push({
    from_status: order.status, to_status: to, note,
    created_at: nowIso(0, new Date().getHours()),
  });
  order.status = to;
}

export function confirmOrder(id: number): Promise<Order> {
  const order = orders.find((o) => o.id === Number(id));
  if (!order) return fail('订单不存在');
  if (order.status !== 'quoted') return fail('当前状态不可确认');
  pushStatus(order, 'confirmed', '用户确认报价');
  return delay(order);
}

export function cancelOrder(id: number): Promise<Order> {
  const order = orders.find((o) => o.id === Number(id));
  if (!order) return fail('订单不存在');
  if (order.status !== 'pending' && order.status !== 'quoted') return fail('当前状态不可取消');
  pushStatus(order, 'canceled', '用户取消订单');
  return delay(order);
}

export function getSlots(date: string): Promise<Slot[]> {
  // 用日期字符串做伪随机,保证同一天置灰的时段稳定;已有预约的时段也置灰
  let hash = 0;
  for (let i = 0; i < date.length; i++) hash = (hash * 31 + date.charCodeAt(i)) % 997;
  const grey1 = hash % SLOT_LIST.length;
  const grey2 = (hash * 3 + 1) % SLOT_LIST.length;
  const booked = appointments
    .filter((a) => a.date === date && a.status === 'booked')
    .map((a) => a.time_slot);
  const slots = SLOT_LIST.map((s, i) => ({
    time_slot: s,
    full: i === grey1 || i === grey2 || booked.indexOf(s) >= 0,
  }));
  return delay(slots);
}

export function createAppointment(data: {
  date: string; time_slot: string; category: string; name: string; phone: string;
}): Promise<Appointment> {
  if (SLOT_LIST.indexOf(data.time_slot) < 0) return fail('时段无效');
  const appt: Appointment = {
    id: appointmentId++,
    date: data.date,
    time_slot: data.time_slot,
    category: data.category as Appointment['category'],
    name: data.name,
    phone: data.phone,
    status: 'booked',
    created_at: nowIso(0, new Date().getHours()),
  };
  appointments.unshift(appt);
  return delay(appt);
}

export function listAppointments(): Promise<Appointment[]> {
  return delay(appointments);
}

export function cancelAppointment(id: number): Promise<Appointment> {
  const appt = appointments.find((a) => a.id === Number(id));
  if (!appt) return fail('预约不存在');
  if (appt.status !== 'booked') return fail('当前状态不可取消');
  appt.status = 'canceled';
  return delay(appt);
}

export function presignUpload(filename: string): Promise<{ upload_url: string; file_url: string }> {
  return delay({
    upload_url: 'https://mock-cos.example.com/upload/' + filename,
    file_url: 'https://mock-cos.example.com/files/' + filename,
  });
}
