// pages/hospital/hospital.js
const app = getApp();
const api = require('../../utils/api');

Page({
  data: {
    location: '',
    department: '',
    hospitals: [],
    searched: false,
    // 预约弹层
    showBooking: false,
    activeHospital: null,
    dateOptions: [],
    dateIndex: 0,
    slots: [],
    selectedSlot: null
  },

  onLoad(options) {
    if (options.department) {
      this.setData({ department: decodeURIComponent(options.department) });
    }
  },

  onLocationInput(e) { this.setData({ location: e.detail.value }); },
  onDepartmentInput(e) { this.setData({ department: e.detail.value }); },

  search() {
    const location = this.data.location.trim() || '市中心';
    api.searchHospitals(location, this.data.department.trim()).then((res) => {
      this.setData({ hospitals: res.hospitals || [], searched: true });
    }).catch(() => {});
  },

  // 打开预约弹层
  openBooking(e) {
    const hospital = e.currentTarget.dataset.hospital;
    const dates = hospital.available_dates || [];
    this.setData({
      showBooking: true,
      activeHospital: hospital,
      dateOptions: dates,
      dateIndex: 0,
      slots: [],
      selectedSlot: null
    });
    if (dates.length) this.loadSlots(hospital.id, dates[0]);
  },

  closeBooking() {
    this.setData({ showBooking: false });
  },

  onDateChange(e) {
    const idx = Number(e.detail.value);
    this.setData({ dateIndex: idx, selectedSlot: null });
    const h = this.data.activeHospital;
    this.loadSlots(h.id, this.data.dateOptions[idx]);
  },

  loadSlots(hospitalId, date) {
    const dept = this.data.department.trim() || (this.data.activeHospital.departments[0]);
    api.getSlots(hospitalId, dept, date).then((res) => {
      this.setData({ slots: res.slots || [] });
    }).catch(() => {});
  },

  selectSlot(e) {
    const slot = e.currentTarget.dataset.slot;
    if (!slot.available) return;
    this.setData({ selectedSlot: slot });
  },

  confirmBooking() {
    const subjectId = app.getSubjectId();
    if (!subjectId) {
      wx.showModal({
        title: '提示', content: '请先登录并添加被陪诊人。', showCancel: false,
        success: () => wx.switchTab({ url: '/pages/profile/profile' })
      });
      return;
    }
    const slot = this.data.selectedSlot;
    if (!slot) {
      wx.showToast({ title: '请选择就诊时间', icon: 'none' });
      return;
    }
    const h = this.data.activeHospital;
    const date = this.data.dateOptions[this.data.dateIndex];
    const startTime = slot.time.split('-')[0]; // 08:00-08:30 -> 08:00
    const dept = this.data.department.trim() || h.departments[0];

    api.createAppointment({
      user_id: subjectId,
      hospital_id: h.id,
      hospital_name: h.name,
      department: dept,
      doctor_name: slot.doctor,
      appointment_date: `${date}T${startTime}:00`
    }).then(() => {
      this.setData({ showBooking: false });
      wx.showToast({ title: '预约成功', icon: 'success' });
      setTimeout(() => wx.switchTab({ url: '/pages/appointment/appointment' }), 1200);
    }).catch(() => {});
  }
});
