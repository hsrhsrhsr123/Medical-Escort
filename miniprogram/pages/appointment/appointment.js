// pages/appointment/appointment.js
const app = getApp();
const api = require('../../utils/api');

const STATUS_MAP = {
  'pending': { text: '待就诊', cls: 'tag-semi' },
  'confirmed': { text: '已确认', cls: 'tag-normal' },
  'completed': { text: '已完成', cls: 'tag-normal' },
  'cancelled': { text: '已取消', cls: 'tag-urgent' }
};

Page({
  data: {
    hasUser: false,
    subjectName: '',
    appointments: []
  },

  onShow() {
    const subject = app.getSubject();
    if (!subject) {
      this.setData({ hasUser: false, appointments: [], subjectName: '' });
      return;
    }
    this.setData({ hasUser: true, subjectName: subject.name });
    this.loadAppointments(subject.id);
  },

  loadAppointments(userId) {
    api.getUserAppointments(userId).then((res) => {
      const list = (res.appointments || []).map((a) => ({
        ...a,
        dateText: (a.appointment_date || '').replace('T', ' ').slice(0, 16),
        statusView: STATUS_MAP[a.status] || { text: a.status, cls: 'tag-normal' }
      }));
      this.setData({ appointments: list });
    }).catch(() => {});
  },

  viewGuidance(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/guidance/guidance?appointmentId=${id}` });
  },

  cancel(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '取消预约',
      content: '确定要取消这个预约吗？',
      success: (res) => {
        if (!res.confirm) return;
        api.cancelAppointment(id).then(() => {
          wx.showToast({ title: '已取消', icon: 'success' });
          this.loadAppointments(app.getSubjectId());
        }).catch(() => {});
      }
    });
  },

  goProfile() { wx.switchTab({ url: '/pages/profile/profile' }); },
  goHospital() { wx.navigateTo({ url: '/pages/hospital/hospital' }); },
  goPatients() { wx.navigateTo({ url: '/pages/patients/patients' }); }
});
