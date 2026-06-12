// pages/profile/profile.js
const app = getApp();
const api = require('../../utils/api');

const GENDERS = ['男', '女'];

Page({
  data: {
    user: null,
    avatarChar: '?',
    genders: GENDERS,
    form: {
      name: '', phone: '', genderIndex: 0, age: '',
      chronic_diseases: '', allergies: '',
      emergency_contact_name: '', emergency_contact_phone: ''
    }
  },

  onShow() {
    const user = app.globalData.userInfo;
    this.setData({
      user,
      avatarChar: user && user.name ? user.name.charAt(0) : '?'
    });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`form.${field}`]: e.detail.value });
  },

  onGender(e) {
    this.setData({ 'form.genderIndex': Number(e.detail.value) });
  },

  // 用手机号查找已有账号（登录）
  login() {
    const phone = this.data.form.phone.trim();
    if (!phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    api.getUserByPhone(phone).then((res) => {
      const user = res.user || res;
      app.setUser(user);
      this.setData({ user, avatarChar: user.name ? user.name.charAt(0) : '?' });
      wx.showToast({ title: '登录成功', icon: 'success' });
    }).catch(() => {
      wx.showToast({ title: '未找到账号，请先登记', icon: 'none' });
    });
  },

  // 登记（注册）
  register() {
    const f = this.data.form;
    if (!f.name.trim() || !f.phone.trim()) {
      wx.showToast({ title: '请填写姓名和手机号', icon: 'none' });
      return;
    }
    const data = {
      name: f.name.trim(),
      phone: f.phone.trim(),
      gender: GENDERS[f.genderIndex],
      age: f.age ? Number(f.age) : null,
      chronic_diseases: f.chronic_diseases.trim() || null,
      allergies: f.allergies.trim() || null,
      emergency_contact_name: f.emergency_contact_name.trim() || null,
      emergency_contact_phone: f.emergency_contact_phone.trim() || null
    };
    api.createUser(data).then((resUser) => {
      // 后端返回的基础字段与本地填写的健康信息合并，便于立即展示健康档案
      const user = Object.assign({}, data, resUser);
      app.setUser(user);
      this.setData({ user, avatarChar: user.name ? user.name.charAt(0) : '?' });
      wx.showToast({ title: '登记成功', icon: 'success' });
    }).catch(() => {});
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出吗？',
      success: (res) => {
        if (!res.confirm) return;
        app.clearUser();
        this.setData({ user: null });
      }
    });
  }
});
