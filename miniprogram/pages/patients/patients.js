// pages/patients/patients.js
const app = getApp();
const api = require('../../utils/api');

const GENDERS = ['男', '女'];
const RELATIONS = ['父亲', '母亲', '配偶', '本人', '其他'];

Page({
  data: {
    patients: [],
    activeId: null,
    genders: GENDERS,
    relations: RELATIONS,
    showForm: false,
    form: {
      name: '', relationIndex: 0, phone: '', genderIndex: 0, age: '',
      chronic_diseases: '', allergies: '',
      emergency_contact_name: '', emergency_contact_phone: ''
    }
  },

  onShow() {
    const user = app.globalData.userInfo;
    if (!user) {
      wx.showModal({
        title: '提示', content: '请先登录后再管理被陪诊人。', showCancel: false,
        success: () => wx.switchTab({ url: '/pages/profile/profile' })
      });
      return;
    }
    const active = app.globalData.activePatient;
    this.setData({ activeId: active ? active.id : null });
    this.loadPatients(user.id);
  },

  loadPatients(guardianId) {
    api.listPatients(guardianId).then((res) => {
      const patients = res.patients || [];
      this.setData({ patients });
      // 若尚未选择被陪诊人但已有数据，默认选中第一位
      if (!app.globalData.activePatient && patients.length) {
        this.choosePatient({ currentTarget: { dataset: { patient: patients[0] } } });
      }
    }).catch(() => {});
  },

  // 选择/切换当前被陪诊人
  choosePatient(e) {
    const patient = e.currentTarget.dataset.patient;
    app.setActivePatient(patient);
    this.setData({ activeId: patient.id });
    wx.showToast({ title: `已切换为 ${patient.name}`, icon: 'none' });
  },

  // 打开/关闭新增表单
  openForm() { this.setData({ showForm: true }); },
  closeForm() {
    this.setData({
      showForm: false,
      form: {
        name: '', relationIndex: 0, phone: '', genderIndex: 0, age: '',
        chronic_diseases: '', allergies: '',
        emergency_contact_name: '', emergency_contact_phone: ''
      }
    });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`form.${field}`]: e.detail.value });
  },
  onRelation(e) { this.setData({ 'form.relationIndex': Number(e.detail.value) }); },
  onGender(e) { this.setData({ 'form.genderIndex': Number(e.detail.value) }); },

  addPatient() {
    const f = this.data.form;
    if (!f.name.trim()) {
      wx.showToast({ title: '请填写姓名', icon: 'none' });
      return;
    }
    const data = {
      name: f.name.trim(),
      relation: RELATIONS[f.relationIndex],
      phone: f.phone.trim() || null,
      gender: GENDERS[f.genderIndex],
      age: f.age ? Number(f.age) : null,
      chronic_diseases: f.chronic_diseases.trim() || null,
      allergies: f.allergies.trim() || null,
      emergency_contact_name: f.emergency_contact_name.trim() || null,
      emergency_contact_phone: f.emergency_contact_phone.trim() || null
    };
    api.addPatient(app.globalData.userInfo.id, data).then((patient) => {
      this.closeForm();
      wx.showToast({ title: '已添加', icon: 'success' });
      // 新增后默认设为当前被陪诊人
      app.setActivePatient(patient);
      this.setData({ activeId: patient.id });
      this.loadPatients(app.globalData.userInfo.id);
    }).catch(() => {});
  },

  removePatient(e) {
    const patient = e.currentTarget.dataset.patient;
    wx.showModal({
      title: '删除被陪诊人',
      content: `确定删除「${patient.name}」吗？其就医记录也将一并清除。`,
      success: (res) => {
        if (!res.confirm) return;
        api.deletePatient(patient.id).then(() => {
          if (app.globalData.activePatient && app.globalData.activePatient.id === patient.id) {
            app.setActivePatient(null);
            this.setData({ activeId: null });
          }
          wx.showToast({ title: '已删除', icon: 'success' });
          this.loadPatients(app.globalData.userInfo.id);
        }).catch(() => {});
      }
    });
  }
});
