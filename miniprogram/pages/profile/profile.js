// pages/profile/profile.js
const app = getApp();
const api = require('../../utils/api');

const GENDERS = ['男', '女'];

Page({
  data: {
    user: null,
    avatarChar: '?',
    editing: false,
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

  // 微信一键登录
  wxLogin() {
    app.wxLogin().then((user) => {
      this.applyUser(user);
      wx.showToast({ title: user.is_new ? '欢迎使用' : '登录成功', icon: 'success' });
      // 加载已管理的被陪诊人，若有则默认选中第一位
      api.listPatients(user.id).then((res) => {
        const patients = res.patients || [];
        if (patients.length && !app.globalData.activePatient) {
          app.setActivePatient(patients[0]);
        }
      }).catch(() => {});
      // 新用户引导补全资料
      if (user.is_new || !user.phone) {
        this.editProfile();
      }
    }).catch(() => {
      wx.showToast({ title: '微信登录失败', icon: 'none' });
    });
  },

  // 用手机号查找已有账号（登录）
  login() {
    const phone = this.data.form.phone.trim();
    if (!phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    api.getUserByPhone(phone).then((res) => {
      this.applyUser(res.user || res);
      wx.showToast({ title: '登录成功', icon: 'success' });
    }).catch(() => {
      wx.showToast({ title: '未找到账号，请先登记', icon: 'none' });
    });
  },

  // 登记（注册）
  register() {
    const data = this.collectForm();
    if (!data) return;
    if (!data.phone) {
      wx.showToast({ title: '请填写手机号', icon: 'none' });
      return;
    }
    api.createUser(data).then((resUser) => {
      // 后端基础字段 + 本地健康信息合并，便于立即展示
      this.applyUser(Object.assign({}, data, resUser));
      wx.showToast({ title: '登记成功', icon: 'success' });
    }).catch(() => {});
  },

  // 进入资料编辑（用当前用户预填表单）
  editProfile() {
    const u = this.data.user || {};
    this.setData({
      editing: true,
      'form.name': u.name && u.name !== '微信用户' ? u.name : '',
      'form.phone': u.phone || '',
      'form.age': u.age != null ? String(u.age) : '',
      'form.genderIndex': u.gender === '女' ? 1 : 0,
      'form.chronic_diseases': u.chronic_diseases || '',
      'form.allergies': u.allergies || '',
      'form.emergency_contact_name': u.emergency_contact_name || '',
      'form.emergency_contact_phone': u.emergency_contact_phone || ''
    });
  },

  cancelEdit() {
    this.setData({ editing: false });
  },

  // 保存资料（更新已登录用户）
  saveProfile() {
    const data = this.collectForm();
    if (!data) return;
    api.updateUser(this.data.user.id, data).then(() => {
      this.applyUser(Object.assign({}, this.data.user, data));
      this.setData({ editing: false });
      wx.showToast({ title: '已保存', icon: 'success' });
    }).catch(() => {});
  },

  goPatients() {
    wx.navigateTo({ url: '/pages/patients/patients' });
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出吗？',
      success: (res) => {
        if (!res.confirm) return;
        app.clearUser();
        this.setData({ user: null, editing: false });
      }
    });
  },

  // 从表单收集数据；姓名为必填
  collectForm() {
    const f = this.data.form;
    if (!f.name.trim()) {
      wx.showToast({ title: '请填写姓名', icon: 'none' });
      return null;
    }
    return {
      name: f.name.trim(),
      phone: f.phone.trim() || null,
      gender: GENDERS[f.genderIndex],
      age: f.age ? Number(f.age) : null,
      chronic_diseases: f.chronic_diseases.trim() || null,
      allergies: f.allergies.trim() || null,
      emergency_contact_name: f.emergency_contact_name.trim() || null,
      emergency_contact_phone: f.emergency_contact_phone.trim() || null
    };
  },

  // 统一保存并刷新界面
  applyUser(user) {
    app.setUser(user);
    this.setData({
      user,
      avatarChar: user.name ? user.name.charAt(0) : '微'
    });
  }
});
