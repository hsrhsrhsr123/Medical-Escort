// pages/guidance/guidance.js
const api = require('../../utils/api');

Page({
  data: {
    appointmentInfo: null,
    timeline: [],
    process: [],
    reminders: []
  },

  onLoad(options) {
    if (options.appointmentId) {
      this.loadFull(options.appointmentId);
    } else {
      this.loadGenericSteps();
    }
  },

  // 把后端的 process 对象转成有序数组
  normalizeProcess(processObj) {
    const order = ['registration', 'waiting', 'consultation', 'examination', 'payment', 'pharmacy', 'finish'];
    const keys = Object.keys(processObj || {});
    const sorted = keys.sort((a, b) => {
      const ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    return sorted.map((k, idx) => ({
      key: k,
      no: idx + 1,
      name: processObj[k].name,
      steps: processObj[k].steps
    }));
  },

  loadFull(appointmentId) {
    api.getFullGuidance(appointmentId).then((res) => {
      this.setData({
        appointmentInfo: res.appointment_info || null,
        timeline: res.timeline || [],
        process: this.normalizeProcess(res.process),
        reminders: res.important_reminders || []
      });
    }).catch(() => {});
  },

  loadGenericSteps() {
    api.getGuidanceSteps().then((res) => {
      this.setData({ process: this.normalizeProcess(res.steps) });
    }).catch(() => {});
  }
});
