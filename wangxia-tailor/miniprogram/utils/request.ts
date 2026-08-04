// ============================================================
// 统一请求层。
//   USE_MOCK = true  → api.* 全部走 utils/mock.ts 假实现(默认)
//   USE_MOCK = false → 走真实后端(BASE_URL 指向 FastAPI,详见 docs/api.md)
// 两种模式下 api.* 的函数签名与返回结构完全一致。
// ============================================================

import * as mock from './mock';
import {
  Address, Appointment, CaseItem, Measurement, Order, OrderCreatePayload,
  ServiceItem, Slot, User,
} from './types';

export const USE_MOCK = true;
export const BASE_URL = 'http://127.0.0.1:8000/api'; // 真机联调时改为局域网 IP 或线上域名

interface ApiResp<T> {
  code: number;
  msg: string;
  data: T;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

function rawRequest<T>(method: Method, path: string, data?: any): Promise<T> {
  const token = wx.getStorageSync('token');
  return new Promise<T>((resolve, reject) => {
    wx.request({
      url: BASE_URL + path,
      method,
      data,
      header: token ? { Authorization: 'Bearer ' + token } : {},
      success: (res) => {
        const body = res.data as ApiResp<T>;
        if (res.statusCode >= 200 && res.statusCode < 300 && body && body.code === 0) {
          resolve(body.data);
          return;
        }
        if (res.statusCode === 401) {
          wx.removeStorageSync('token'); // token 失效,下次调用重新登录
        }
        const msg = (body && body.msg) || `请求失败(${res.statusCode})`;
        wx.showToast({ title: msg, icon: 'none' });
        reject(body || res);
      },
      fail: (err) => {
        wx.showToast({ title: '网络异常,请稍后重试', icon: 'none' });
        reject(err);
      },
    });
  });
}

function wxLoginCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => (res.code ? resolve(res.code) : reject(res)),
      fail: reject,
    });
  });
}

async function realLogin(): Promise<{ token: string; user: User }> {
  const code = await wxLoginCode();
  const data = await rawRequest<{ token: string; user: User }>('POST', '/auth/wx-login', { code });
  wx.setStorageSync('token', data.token);
  return data;
}

async function ensureToken(): Promise<void> {
  if (USE_MOCK) return;
  if (!wx.getStorageSync('token')) await realLogin();
}

async function authed<T>(method: Method, path: string, data?: any): Promise<T> {
  await ensureToken();
  return rawRequest<T>(method, path, data);
}

export const api = {
  // ---- 登录 / 用户 ----
  wxLogin(): Promise<{ token: string; user: User }> {
    return USE_MOCK ? mock.wxLogin() : realLogin();
  },
  getMe(): Promise<User> {
    return USE_MOCK ? mock.getMe() : authed('GET', '/me');
  },
  updateProfile(data: { nickname?: string; avatar?: string }): Promise<User> {
    return USE_MOCK ? mock.updateProfile(data) : authed('PATCH', '/me', data);
  },

  // ---- 尺寸档案 ----
  listMeasurements(): Promise<Measurement[]> {
    return USE_MOCK ? mock.listMeasurements() : authed('GET', '/measurements');
  },
  saveMeasurement(data: Partial<Measurement>): Promise<Measurement> {
    if (USE_MOCK) return mock.saveMeasurement(data);
    return data.id
      ? authed('PUT', `/measurements/${data.id}`, data)
      : authed('POST', '/measurements', data);
  },
  deleteMeasurement(id: number): Promise<null> {
    return USE_MOCK ? mock.deleteMeasurement(id) : authed('DELETE', `/measurements/${id}`);
  },

  // ---- 收货地址 ----
  listAddresses(): Promise<Address[]> {
    return USE_MOCK ? mock.listAddresses() : authed('GET', '/addresses');
  },
  saveAddress(data: Partial<Address>): Promise<Address> {
    if (USE_MOCK) return mock.saveAddress(data);
    return data.id
      ? authed('PUT', `/addresses/${data.id}`, data)
      : authed('POST', '/addresses', data);
  },
  deleteAddress(id: number): Promise<null> {
    return USE_MOCK ? mock.deleteAddress(id) : authed('DELETE', `/addresses/${id}`);
  },

  // ---- 价目 / 案例 ----
  getServices(category?: string): Promise<ServiceItem[]> {
    return USE_MOCK
      ? mock.getServices(category)
      : authed('GET', '/services', category ? { category } : undefined);
  },
  getCases(): Promise<CaseItem[]> {
    return USE_MOCK ? mock.getCases() : authed('GET', '/cases');
  },
  getCaseDetail(id: number): Promise<CaseItem> {
    return USE_MOCK ? mock.getCaseDetail(id) : authed('GET', `/cases/${id}`);
  },

  // ---- 订单 ----
  createOrder(payload: OrderCreatePayload): Promise<Order> {
    return USE_MOCK ? mock.createOrder(payload) : authed('POST', '/orders', payload);
  },
  listOrders(status?: string): Promise<Order[]> {
    return USE_MOCK
      ? mock.listOrders(status)
      : authed('GET', '/orders', status ? { status } : undefined);
  },
  getOrder(id: number): Promise<Order> {
    return USE_MOCK ? mock.getOrder(id) : authed('GET', `/orders/${id}`);
  },
  confirmOrder(id: number): Promise<Order> {
    return USE_MOCK ? mock.confirmOrder(id) : authed('POST', `/orders/${id}/confirm`);
  },
  cancelOrder(id: number): Promise<Order> {
    return USE_MOCK ? mock.cancelOrder(id) : authed('POST', `/orders/${id}/cancel`);
  },

  // ---- 量体预约 ----
  getSlots(date: string): Promise<Slot[]> {
    return USE_MOCK ? mock.getSlots(date) : authed('GET', '/appointments/slots', { date });
  },
  createAppointment(data: {
    date: string; time_slot: string; category: string; name: string; phone: string;
  }): Promise<Appointment> {
    return USE_MOCK ? mock.createAppointment(data) : authed('POST', '/appointments', data);
  },
  listAppointments(): Promise<Appointment[]> {
    return USE_MOCK ? mock.listAppointments() : authed('GET', '/appointments');
  },
  cancelAppointment(id: number): Promise<Appointment> {
    return USE_MOCK ? mock.cancelAppointment(id) : authed('POST', `/appointments/${id}/cancel`);
  },

  // ---- 上传(COS 预签名桩)----
  presignUpload(filename: string): Promise<{ upload_url: string; file_url: string }> {
    return USE_MOCK ? mock.presignUpload(filename) : authed('POST', '/upload/presign', { filename });
  },
};
