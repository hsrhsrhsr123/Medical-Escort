// pages/medication/medication.js
const app = getApp();
const api = require('../../utils/api');

const TIMING_OPTIONS = ['早饭后', '午饭后', '晚饭后', '睡前', '需要时'];
const FREQ_OPTIONS = ['每日1次', '每日2次', '每日3次', '需要时服用'];

Page({
  data: {
    timingOptions: TIMING_OPTIONS,
    freqOptions: FREQ_OPTIONS,
    // 当前正在录入的药品
    form: { name: '', dosage: '', freqIndex: 0, timingIndex: 0, duration: '7天' },
    medications: [],
    scheduleGroups: []
  },

  onName(e) { this.setData({ 'form.name': e.detail.value }); },
  onDosage(e) { this.setData({ 'form.dosage': e.detail.value }); },
  onDuration(e) { this.setData({ 'form.duration': e.detail.value }); },
  onFreq(e) { this.setData({ 'form.freqIndex': Number(e.detail.value) }); },
  onTiming(e) { this.setData({ 'form.timingIndex': Number(e.detail.value) }); },

  addMedication() {
    const f = this.data.form;
    if (!f.name.trim()) {
      wx.showToast({ title: '请输入药品名称', icon: 'none' });
      return;
    }
    const med = {
      name: f.name.trim(),
      dosage: f.dosage.trim() || '遵医嘱',
      frequency: FREQ_OPTIONS[f.freqIndex],
      timing: TIMING_OPTIONS[f.timingIndex],
      duration: f.duration.trim() || '7天'
    };
    this.setData({
      medications: this.data.medications.concat(med),
      form: { name: '', dosage: '', freqIndex: 0, timingIndex: 0, duration: '7天' }
    });
  },

  removeMedication(e) {
    const idx = e.currentTarget.dataset.index;
    const list = this.data.medications.slice();
    list.splice(idx, 1);
    this.setData({ medications: list });
  },

  generate() {
    if (this.data.medications.length === 0) {
      wx.showToast({ title: '请先添加药品', icon: 'none' });
      return;
    }
    const user = app.globalData.userInfo;
    const userId = user ? user.id : 0;

    api.generateReminders({
      user_id: userId,
      medications: this.data.medications
    }).then((res) => {
      this.groupReminders(res.reminders || []);
      wx.showToast({ title: `已生成${res.count || 0}条提醒`, icon: 'success' });
    }).catch(() => {});
  },

  // 把提醒按日期分组，每组按时间展示
  groupReminders(reminders) {
    const map = {};
    reminders.forEach((r) => {
      if (!map[r.date]) map[r.date] = [];
      map[r.date].push(r);
    });
    const groups = Object.keys(map).sort().map((date) => ({
      date,
      items: map[date].sort((a, b) => a.time.localeCompare(b.time))
    }));
    this.setData({ scheduleGroups: groups });
  }
});
