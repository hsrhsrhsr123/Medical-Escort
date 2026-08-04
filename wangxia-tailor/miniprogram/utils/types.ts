// 前后端共用的数据结构定义(与 server 端 Pydantic Schema / docs/api.md 保持一致)

export type Category = 'custom' | 'alter' | 'care';

export type OrderStatus =
  | 'pending'    // 待确认(店主未报价)
  | 'quoted'     // 已报价(待用户确认)
  | 'confirmed'  // 已确认
  | 'processing' // 制作中
  | 'ready'      // 待取衣(到店自取)
  | 'shipped'    // 已寄出(顺丰寄回)
  | 'done'       // 已完成
  | 'canceled';  // 已取消

export type PickupType = 'store' | 'express';
export type SizeMode = 'profile' | 'manual' | 'appointment' | 'none';
export type ApptStatus = 'booked' | 'done' | 'canceled';

export interface User {
  id: number;
  nickname: string;
  avatar: string;
  phone: string;
}

export interface Measurement {
  id: number;
  label: string;
  height: number | null;
  weight: number | null;
  shoulder: number | null;
  bust: number | null;
  waist: number | null;
  hip: number | null;
  sleeve: number | null;
  pant_length: number | null;
  remark: string;
  is_default: boolean;
}

export interface Address {
  id: number;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  is_default: boolean;
}

export interface ServiceItem {
  id: number;
  category: Category;
  name: string;
  base_price: number;
  price_note: string;
}

export interface CaseItem {
  id: number;
  title: string;
  cover: string;         // 图片 URL,MVP 阶段为空串,用色块占位
  cover_color: string;   // 占位色块颜色
  images: string[];
  image_colors: string[];
  description: string;
  category: Category;
}

export interface StatusLog {
  from_status: string | null;
  to_status: string;
  note: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_no: string;
  category: Category;
  status: OrderStatus;
  images: string[];
  measurement_snapshot: Record<string, any> | null;
  remark: string;
  quote_price: number | null;
  pay_status: 'unpaid' | 'offline_paid';
  expect_date: string;
  pickup_type: PickupType;
  address_snapshot: Address | null;
  created_at: string;
  status_logs: StatusLog[];
}

export interface OrderCreatePayload {
  category: Category;
  images: string[];
  size_mode: SizeMode;
  measurement_id: number | null;
  manual: Record<string, number> | null;
  remark: string;
  expect_date: string;
  pickup_type: PickupType;
  address_id: number | null;
}

export interface Appointment {
  id: number;
  date: string;
  time_slot: string;
  category: Category;
  name: string;
  phone: string;
  status: ApptStatus;
  created_at: string;
}

export interface Slot {
  time_slot: string;
  full: boolean;
}
