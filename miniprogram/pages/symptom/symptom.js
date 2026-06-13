// pages/symptom/symptom.js
const app = getApp();
const api = require('../../utils/api');

const URGENCY_MAP = {
  'normal': { text: '普通', cls: 'tag-normal' },
  'semi-urgent': { text: '较紧急', cls: 'tag-semi' },
  'urgent': { text: '紧急', cls: 'tag-urgent' }
};

Page({
  data: {
    symptoms: '',
    result: null,
    urgencyView: null
  },

  onSymptomInput(e) {
    this.setData({ symptoms: e.detail.value });
  },

  analyze() {
    const symptoms = this.data.symptoms.trim();
    if (!symptoms) {
      wx.showToast({ title: '请先描述症状', icon: 'none' });
      return;
    }
    const subjectId = app.getSubjectId();
    if (!subjectId) {
      wx.showModal({
        title: '提示',
        content: '请先登录并添加被陪诊人后再使用。',
        showCancel: false,
        success: () => wx.switchTab({ url: '/pages/profile/profile' })
      });
      return;
    }

    api.analyzeSymptoms({ user_id: subjectId, symptoms }).then((res) => {
      const urgencyView = URGENCY_MAP[res.urgency] || URGENCY_MAP['normal'];
      this.setData({ result: res, urgencyView });
    }).catch(() => {});
  },

  goHospital() {
    const dept = this.data.result ? this.data.result.recommended_department : '';
    wx.navigateTo({ url: `/pages/hospital/hospital?department=${encodeURIComponent(dept || '')}` });
  }
});
