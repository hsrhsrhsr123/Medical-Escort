// pages/index/index.js
const app = getApp();

Page({
  data: {
    userName: '',
    subjectName: '',
    loggedIn: false,
    features: [
      { key: 'symptom', icon: '🩺', title: '症状分析', desc: 'AI 智能导诊推荐科室', url: '/pages/symptom/symptom' },
      { key: 'hospital', icon: '🏥', title: '预约挂号', desc: '查找医院并预约就诊', url: '/pages/hospital/hospital' },
      { key: 'guidance', icon: '🧭', title: '就医指导', desc: '看病流程全程引导', url: '/pages/guidance/guidance' },
      { key: 'medication', icon: '💊', title: '用药提醒', desc: '生成用药时间表', url: '/pages/medication/medication' }
    ]
  },

  onShow() {
    const user = app.globalData.userInfo;
    const subject = app.getSubject();
    this.setData({
      userName: user ? user.name : '',
      loggedIn: !!user,
      subjectName: subject ? subject.name : ''
    });
  },

  goPatients() {
    if (!app.globalData.userInfo) {
      wx.switchTab({ url: '/pages/profile/profile' });
      return;
    }
    wx.navigateTo({ url: '/pages/patients/patients' });
  },

  goFeature(e) {
    const url = e.currentTarget.dataset.url;
    wx.navigateTo({ url });
  },

  callEmergency() {
    wx.showModal({
      title: '紧急呼叫',
      content: '如遇紧急情况，请立即拨打 120 急救电话或前往医院急诊。',
      confirmText: '拨打120',
      success(res) {
        if (res.confirm) {
          wx.makePhoneCall({ phoneNumber: '120' });
        }
      }
    });
  }
});
