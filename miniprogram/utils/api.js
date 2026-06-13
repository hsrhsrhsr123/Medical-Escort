// utils/api.js
// 与后端 FastAPI 接口一一对应的方法集合。
const { request } = require('./request');

module.exports = {
  // ===== 用户管理 =====
  wxLogin: (data) => request({ url: '/api/users/wx-login', method: 'POST', data }),
  createUser: (data) => request({ url: '/api/users/', method: 'POST', data }),
  getUser: (userId) => request({ url: `/api/users/${userId}` }),
  getUserByPhone: (phone) => request({ url: `/api/users/phone/${phone}` }),
  updateUser: (userId, data) => request({ url: `/api/users/${userId}`, method: 'PUT', data }),
  getHealthProfile: (userId) => request({ url: `/api/users/${userId}/health-profile` }),

  // ===== 被陪诊人（老人）管理 =====
  listPatients: (guardianId) => request({ url: `/api/users/${guardianId}/patients` }),
  addPatient: (guardianId, data) => request({ url: `/api/users/${guardianId}/patients`, method: 'POST', data }),
  deletePatient: (patientId) => request({ url: `/api/users/patients/${patientId}`, method: 'DELETE' }),

  // ===== 预约挂号 =====
  analyzeSymptoms: (data) => request({ url: '/api/appointments/analyze-symptoms', method: 'POST', data }),
  searchHospitals: (location, department) =>
    request({ url: `/api/appointments/hospitals?location=${encodeURIComponent(location)}${department ? '&department=' + encodeURIComponent(department) : ''}` }),
  getSlots: (hospitalId, department, date) =>
    request({ url: `/api/appointments/hospitals/${hospitalId}/slots?department=${encodeURIComponent(department)}&date=${date}` }),
  createAppointment: (data) => request({ url: '/api/appointments/', method: 'POST', data }),
  getUserAppointments: (userId) => request({ url: `/api/appointments/user/${userId}/appointments` }),
  getAppointment: (id) => request({ url: `/api/appointments/${id}` }),
  cancelAppointment: (id) => request({ url: `/api/appointments/${id}/cancel`, method: 'PUT' }),

  // ===== 就医指导 =====
  getFullGuidance: (appointmentId) => request({ url: `/api/guidance/appointment/${appointmentId}/full` }),
  getGuidanceSteps: () => request({ url: '/api/guidance/steps' }),

  // ===== 用药指导 =====
  generateReminders: (data) => request({ url: '/api/medications/reminders', method: 'POST', data }),
  checkInteractions: (medications) => request({ url: '/api/medications/check-interactions', method: 'POST', data: medications }),
  getUserMedications: (userId) => request({ url: `/api/medications/user/${userId}/medications` })
};
