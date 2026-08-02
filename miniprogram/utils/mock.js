/**
 * 内置模拟数据。
 * 后端(FastAPI)不可用时,request.js 会自动降级到这里,
 * 保证小程序在微信开发者工具中可以离线完整演示。
 */

/* ---------------- 首页攻略/科普内容(瀑布流) ---------------- */
const ARTICLES = [
  {
    id: 1, category: '就医攻略', emoji: '🏥', cover: 0, height: 320,
    title: '三甲医院挂号全攻略:第一次陪爸妈看病不迷路',
    author: '陪诊小周', avatar: '🧑‍⚕️', views: 12800, likes: 856,
    content: [
      '第一次陪父母去大医院,最怕的就是"两眼一抹黑"。这篇攻略把挂号到取药的完整路线讲清楚。',
      '1. 提前挂号:大部分三甲医院放号时间是前一天晚上 8 点或早上 7 点,用官方公众号或小程序抢号最稳。',
      '2. 带齐三件套:身份证、医保卡(或电子医保凭证)、既往病历和检查报告。',
      '3. 到院先取号:自助机刷身份证取号,再到对应科室分诊台报到,别直接在诊室门口干等。',
      '4. 检查缴费尽量用自助机或线上支付,窗口排队时间通常是自助机的 3 倍。',
      '5. 取药前先核对清单:药房叫号后核对药品名称、用法用量,有疑问当场问药师。'
    ]
  },
  {
    id: 2, category: '健康科普', emoji: '🩺', cover: 1, height: 260,
    title: '带爸妈体检前必看:这 8 项检查最值得做',
    author: '安心医生', avatar: '👩‍⚕️', views: 9600, likes: 723,
    content: [
      '60 岁以上老人体检,别只做最基础的套餐。以下 8 项性价比最高:',
      '血压/血糖/血脂三件套、颈动脉超声、心电图+心脏彩超、低剂量胸部CT、骨密度、胃肠镜(5 年一次)、眼底检查、肿瘤标志物筛查。',
      '提示:体检前一天清淡饮食,晚上 10 点后禁食,高血压药可以用一小口水正常吃。'
    ]
  },
  {
    id: 3, category: '慢病管理', emoji: '🥗', cover: 2, height: 300,
    title: '高血压老人日常饮食清单,照着吃就对了',
    author: '营养师大乔', avatar: '👨‍🍳', views: 15200, likes: 1024,
    content: [
      '控盐是第一位:每天食盐不超过 5 克,少吃咸菜、腊肉、豆腐乳。',
      '推荐多吃:芹菜、菠菜、香蕉、燕麦、深海鱼、脱脂牛奶。',
      '注意:柚子会影响部分降压药代谢,服用地平类药物期间尽量不吃柚子。',
      '每周监测血压并记录,复诊时带给医生看,比口头描述有用得多。'
    ]
  },
  {
    id: 4, category: '就医攻略', emoji: '💳', cover: 3, height: 250,
    title: '医保报销流程详解,看完能省不少钱',
    author: '陪诊小周', avatar: '🧑‍⚕️', views: 20100, likes: 1355,
    content: [
      '门诊报销:挂号时出示医保卡,结算时自动抵扣,无需额外操作。',
      '住院报销:入院 3 日内办理医保登记,出院时直接结算个人自付部分。',
      '异地就医:先在"国家医保服务平台"App 备案,再选择开通异地结算的医院,即可直接刷卡。',
      '保存好所有发票和费用清单,商业保险二次报销会用到。'
    ]
  },
  {
    id: 5, category: '就医攻略', emoji: '⏰', cover: 4, height: 330,
    title: '陪爸妈看病一天的完整时间线(亲测)',
    author: '北漂阿楠', avatar: '🧑', views: 8700, likes: 645,
    content: [
      '7:00 出发,避开早高峰;7:40 到院自助机取号。',
      '8:00 科室分诊台报到,等叫号;8:40 进诊室,提前把症状、病史写在备忘录里,3 分钟讲清楚。',
      '9:10 开检查单,先缴费再去检查科室排队;11:30 拿到报告回诊室复诊。',
      '12:00 医生开处方,缴费取药;13:00 结束,全程约 5 小时。',
      '经验:检查项目多时,先做要空腹的(抽血、B超),再做不限饮食的。'
    ]
  },
  {
    id: 6, category: '健康科普', emoji: '🚑', cover: 5, height: 270,
    title: '老人半夜突发胸痛怎么办?急救三步走',
    author: '急诊科老K', avatar: '👨‍⚕️', views: 31000, likes: 2210,
    content: [
      '第一步:立即停止活动,原地坐下或半躺,保持安静,不要走动。',
      '第二步:立刻拨打 120,说清地址、症状和开门方式,不要自行打车去医院。',
      '第三步:若既往有冠心病且无低血压,可舌下含服硝酸甘油 1 片;阿司匹林是否嚼服请听 120 调度指导。',
      '切记:胸痛超过 5 分钟不缓解,按心梗处理,时间就是心肌。'
    ]
  },
  {
    id: 7, category: '慢病管理', emoji: '🩸', cover: 0, height: 280,
    title: '糖尿病复诊要查哪些项目?一张清单看懂',
    author: '内分泌陈医生', avatar: '👩‍⚕️', views: 7400, likes: 512,
    content: [
      '每 3 个月:糖化血红蛋白(HbA1c)、空腹及餐后血糖。',
      '每 6 个月:肝肾功能、血脂、尿微量白蛋白。',
      '每年:眼底检查、足部神经检查、颈动脉超声。',
      '复诊带上血糖记录本,医生调药主要看趋势而不是单次数值。'
    ]
  },
  {
    id: 8, category: '健康科普', emoji: '🔬', cover: 1, height: 240,
    title: 'CT、核磁、B超到底有什么区别?',
    author: '影像科杨技师', avatar: '🧑‍🔬', views: 18600, likes: 1467,
    content: [
      'B超:无辐射、便宜、快,适合腹部脏器、甲状腺、血管等软组织初筛。',
      'CT:速度快、看骨头和肺最清楚,有少量辐射,常用于外伤、肺部筛查。',
      '核磁(MRI):无辐射、软组织分辨率最高,适合颅脑、脊柱、关节,但检查时间长、体内有金属植入物需提前告知。',
      '医生开哪个就做哪个,三者不是"越贵越好",而是各管一段。'
    ]
  },
  {
    id: 9, category: '就医攻略', emoji: '🗺️', cover: 3, height: 300,
    title: '异地就医备案手把手教程(帮父母远程搞定)',
    author: '北漂阿楠', avatar: '🧑', views: 11300, likes: 890,
    content: [
      '打开"国家医保服务平台"App → 首页"异地备案" → 选择参保地和就医地。',
      '备案类型选"异地长期居住"或"临时外出就医",上传身份证照片,1~2 个工作日审核通过。',
      '子女可以用"亲情账户"功能帮父母绑定医保码,远程完成整个备案流程。',
      '备案成功后,在开通异地结算的医院可直接刷医保码结算,不用先垫付再回老家报销。'
    ]
  },
  {
    id: 10, category: '慢病管理', emoji: '💊', cover: 2, height: 260,
    title: '老人吃药总忘?这套用药管理方法请收好',
    author: '安心医生', avatar: '👩‍⚕️', views: 6800, likes: 433,
    content: [
      '用分格药盒按"早中晚 × 一周"提前分装,吃没吃一目了然。',
      '把用药时间和固定生活习惯绑定:早饭后、午间新闻后、睡前刷牙前。',
      '在本小程序"用药管理"里设置提醒,子女也能远程查看服药计划。',
      '药品说明书别扔,装进一个透明文件袋,复诊时整袋带上。'
    ]
  }
]

/* ---------------- 医院数据 ---------------- */
const HOSPITALS = [
  {
    id: 'h001', name: '市人民医院', level: '三级甲等', distance: '1.2km',
    rating: 4.8, monthlyBookings: 2341, cover: 1, emoji: '🏥',
    tags: ['医保定点', '支持陪诊', '当日可约'],
    address: '市中心区人民路 120 号',
    intro: '综合性三级甲等医院,心血管内科为省级重点专科,设有老年病绿色通道。',
    departments: ['心血管内科', '呼吸内科', '消化内科', '神经内科', '内分泌科', '骨科', '眼科', '全科门诊']
  },
  {
    id: 'h002', name: '市中医院', level: '三级乙等', distance: '2.5km',
    rating: 4.6, monthlyBookings: 1287, cover: 3, emoji: '🌿',
    tags: ['医保定点', '中医特色'],
    address: '城东区康宁街 45 号',
    intro: '以中医药特色诊疗为主的综合医院,针灸推拿科在本地口碑突出。',
    departments: ['中医内科', '针灸推拿科', '骨伤科', '康复科', '治未病中心']
  },
  {
    id: 'h003', name: '阳光社区卫生服务中心', level: '一级', distance: '0.5km',
    rating: 4.5, monthlyBookings: 968, cover: 4, emoji: '🏡',
    tags: ['医保定点', '慢病随访', '免排队'],
    address: '阳光小区南门西侧 50 米',
    intro: '家门口的社区医院,支持高血压、糖尿病慢病长处方,人少不用排队。',
    departments: ['全科门诊', '慢病管理', '预防接种', '中医科']
  },
  {
    id: 'h004', name: '省立医院', level: '三级甲等', distance: '5.8km',
    rating: 4.9, monthlyBookings: 5102, cover: 0, emoji: '🏨',
    tags: ['医保定点', '疑难重症', '专家号'],
    address: '省府大道 1 号',
    intro: '全省规模最大的综合医院,疑难重症诊疗中心,专家号建议提前 3~7 天预约。',
    departments: ['心血管内科', '肿瘤科', '神经外科', '呼吸内科', '眼科', '口腔科', '老年医学科']
  }
]

/* ---------------- 就医流程指导(7 步) ---------------- */
const GUIDANCE_STEPS = [
  {
    step: 1, name: '挂号取号', icon: '🎫', location: '一楼大厅自助机 / 挂号窗口',
    desc: '到医院一楼大厅,在自助机上刷身份证或医保卡,取出预约号条。',
    tips: ['看不懂自助机可以找穿红马甲的志愿者帮忙', '号条上有科室楼层,拍照存好防丢失'],
    voice: '您好,请到一楼大厅的自助机,插入身份证,按屏幕提示取号。取到号条后,请拿好,我们去诊室。'
  },
  {
    step: 2, name: '候诊等待', icon: '🪑', location: '号条上标注的科室候诊区',
    desc: '按号条指引乘电梯到科室,在分诊台扫码或刷卡报到,然后在候诊区等叫号。',
    tips: ['一定要先在分诊台报到,否则不会叫号', '留意屏幕和广播,过号需要重新排队'],
    voice: '请到号条上写的楼层,先在护士分诊台报到,然后坐在候诊区,听到叫您的名字再进诊室。'
  },
  {
    step: 3, name: '医生诊疗', icon: '🩺', location: '诊室',
    desc: '进诊室后,把症状、发病时间和正在吃的药告诉医生,出示以往病历和检查报告。',
    tips: ['提前把要说的话记在手机备忘录里', '听不清医嘱可以请医生写下来或录音'],
    voice: '进诊室后,请告诉医生哪里不舒服、不舒服多久了、平时吃什么药。有以前的报告也请拿给医生看。'
  },
  {
    step: 4, name: '检查检验', icon: '🔬', location: '检验科 / 影像科(先缴费)',
    desc: '医生开了检查单,先到自助机或窗口缴费,再到对应检查科室排队检查。',
    tips: ['抽血、腹部B超需要空腹,先确认再缴费', '记住取报告时间和地点,一般在自助打印机取'],
    voice: '医生开了检查单。请先缴费,然后按单子上的地址去做检查。做完记得按时间取报告,再回来找医生。'
  },
  {
    step: 5, name: '费用缴纳', icon: '💰', location: '自助缴费机 / 收费窗口 / 手机',
    desc: '处方和检查费用可在自助机刷医保卡结算,也可以让子女远程用手机代缴。',
    tips: ['医保卡余额不足可用微信/支付宝补差价', '保留好所有缴费小票'],
    voice: '请到自助缴费机,插入医保卡,按提示缴费。不会操作的话,可以让孩子在手机上帮您付。'
  },
  {
    step: 6, name: '药房取药', icon: '💊', location: '一楼药房',
    desc: '缴费后到药房窗口,把处方或取药条给药师,领药时核对姓名和药品数量。',
    tips: ['当场问清楚每种药一天吃几次、饭前还是饭后', '让药师在药盒上写清用法'],
    voice: '请到一楼药房,把单子给药师。拿到药后,请问清楚每种药怎么吃,可以请药师写在药盒上。'
  },
  {
    step: 7, name: '复诊安排', icon: '📅', location: '医生诊室 / 小程序',
    desc: '按医嘱确认是否需要复诊,在小程序里预约复诊时间并设置用药提醒。',
    tips: ['慢性病一般 2~4 周复诊调药', '把复诊时间告诉家人,方便陪同'],
    voice: '看诊结束了。医生说需要复诊的话,我来帮您预约时间,到时候会提醒您和家人。'
  }
]

/* ---------------- 用药计划 ---------------- */
const MEDICATIONS = [
  { id: 1, name: '缬沙坦胶囊', dosage: '80mg × 1粒', usage: '每日 1 次,早饭后', period: '长期', color: 'blue', times: ['08:00'] },
  { id: 2, name: '二甲双胍片', dosage: '500mg × 1片', usage: '每日 3 次,随餐服用', period: '长期', color: 'green', times: ['08:00', '12:00', '18:00'] },
  { id: 3, name: '阿司匹林肠溶片', dosage: '100mg × 1片', usage: '每日 1 次,晚饭后', period: '长期', color: 'red', times: ['18:00'] },
  { id: 4, name: '阿托伐他汀钙片', dosage: '20mg × 1片', usage: '每日 1 次,睡前', period: '长期', color: 'purple', times: ['21:00'] }
]

/* ---------------- 症状 → 科室 规则(离线导诊) ---------------- */
const SYMPTOM_RULES = [
  { keywords: ['胸痛', '心慌', '心悸', '胸闷', '心跳'], department: '心血管内科', urgency: 'semi-urgent' },
  { keywords: ['呼吸困难', '喘不上气', '咳血'], department: '呼吸内科', urgency: 'urgent' },
  { keywords: ['咳嗽', '发烧', '发热', '感冒', '咽痛', '嗓子'], department: '呼吸内科', urgency: 'normal' },
  { keywords: ['头晕', '头痛', '眩晕', '手麻', '面瘫', '说话不清'], department: '神经内科', urgency: 'semi-urgent' },
  { keywords: ['胃痛', '腹痛', '腹泻', '恶心', '呕吐', '反酸', '便秘'], department: '消化内科', urgency: 'normal' },
  { keywords: ['血糖', '糖尿病', '多饮', '多尿', '消瘦', '甲状腺'], department: '内分泌科', urgency: 'normal' },
  { keywords: ['关节', '腰痛', '腿疼', '骨折', '扭伤', '肩膀', '膝盖'], department: '骨科', urgency: 'normal' },
  { keywords: ['眼', '视力', '看不清', '流泪'], department: '眼科', urgency: 'normal' },
  { keywords: ['牙', '口腔', '牙龈'], department: '口腔科', urgency: 'normal' },
  { keywords: ['皮肤', '瘙痒', '皮疹', '湿疹'], department: '皮肤科', urgency: 'normal' },
  { keywords: ['血压', '高血压'], department: '心血管内科', urgency: 'normal' }
]

const EMERGENCY_KEYWORDS = ['晕倒', '昏迷', '抽搐', '大出血', '剧烈胸痛', '呼吸困难', '说话不清', '一侧无力']

const URGENCY_LABEL = {
  urgent: { text: '紧急', tag: 'tag-red', advice: '建议立即前往急诊或拨打 120,不要等待预约。' },
  'semi-urgent': { text: '较急', tag: 'tag-yellow', advice: '建议 24 小时内就诊,可优先选择当日号源。' },
  normal: { text: '普通', tag: 'tag-green', advice: '可正常预约门诊,注意休息、观察症状变化。' }
}

/* 离线症状分析 */
function analyzeSymptoms(symptoms, patient) {
  const text = symptoms || ''
  let matched = null
  for (const rule of SYMPTOM_RULES) {
    if (rule.keywords.some(k => text.indexOf(k) !== -1)) {
      matched = rule
      break
    }
  }
  let urgency = matched ? matched.urgency : 'normal'
  if (EMERGENCY_KEYWORDS.some(k => text.indexOf(k) !== -1)) {
    urgency = 'urgent'
  }
  const department = matched ? matched.department : '全科门诊'
  const u = URGENCY_LABEL[urgency]
  const advices = [u.advice]
  if (patient && patient.age >= 65) {
    advices.push('老年患者建议家属陪同就诊,携带正在服用的药物清单。')
  }
  advices.push('就诊时向医生说明症状出现的时间、频率和诱因,便于快速诊断。')
  return {
    department,
    urgency,
    urgencyText: u.text,
    urgencyTag: u.tag,
    confidence: matched ? 0.92 : 0.6,
    advices,
    disclaimer: '以上建议由智能分析生成,仅供参考,不能替代医生诊断。紧急情况请立即拨打 120。'
  }
}

/* 生成未来 3 天号源 */
function buildSlots() {
  const days = []
  const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  for (let i = 1; i <= 3; i++) {
    const d = new Date(Date.now() + i * 24 * 3600 * 1000)
    const label = `${d.getMonth() + 1}月${d.getDate()}日`
    days.push({
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      label,
      week: weekMap[d.getDay()],
      slots: [
        { period: '上午', time: '08:00-11:30', remaining: 3 + ((i * 7) % 5) },
        { period: '下午', time: '14:00-17:00', remaining: 5 + ((i * 3) % 6) }
      ]
    })
  }
  return days
}

/* ---------------- 本地预约存取(模拟后端) ---------------- */
const APPT_KEY = 'me_appointments'

function listAppointments() {
  return wx.getStorageSync(APPT_KEY) || []
}

function createAppointment(data) {
  const list = listAppointments()
  const appt = Object.assign({
    id: Date.now(),
    status: 'confirmed',
    statusText: '已预约',
    createdAt: new Date().toLocaleString()
  }, data)
  list.unshift(appt)
  wx.setStorageSync(APPT_KEY, list)
  return appt
}

function cancelAppointment(id) {
  const list = listAppointments().map(a => {
    if (String(a.id) === String(id)) {
      return Object.assign({}, a, { status: 'cancelled', statusText: '已取消' })
    }
    return a
  })
  wx.setStorageSync(APPT_KEY, list)
  return true
}

/* ---------------- 模拟接口路由 ----------------
 * 与 FastAPI 的路径保持一致,便于后续无缝切换到真实后端。
 */
function mockApi({ url, method = 'GET', data = {} }) {
  method = method.toUpperCase()

  if (url === '/api/appointments/analyze-symptoms' && method === 'POST') {
    return analyzeSymptoms(data.symptoms, data.patient)
  }
  if (url.indexOf('/api/appointments/hospitals') === 0 && url.indexOf('/slots') !== -1) {
    return buildSlots()
  }
  if (url.indexOf('/api/appointments/hospitals') === 0) {
    let list = HOSPITALS
    if (data.department) {
      list = list.filter(h => h.departments.indexOf(data.department) !== -1)
    }
    if (data.keyword) {
      list = list.filter(h =>
        h.name.indexOf(data.keyword) !== -1 ||
        h.departments.some(dep => dep.indexOf(data.keyword) !== -1)
      )
    }
    return list
  }
  if (url === '/api/appointments/' && method === 'POST') {
    return createAppointment(data)
  }
  if (/^\/api\/appointments\/[^/]+\/cancel$/.test(url) && method === 'PUT') {
    return cancelAppointment(url.split('/')[3])
  }
  if (/^\/api\/appointments\/user\/[^/]+\/appointments$/.test(url)) {
    return listAppointments()
  }
  if (url === '/api/guidance/steps') {
    return GUIDANCE_STEPS
  }
  if (/^\/api\/medications\/user\/[^/]+\/medications$/.test(url)) {
    return MEDICATIONS
  }
  return undefined
}

module.exports = {
  ARTICLES,
  HOSPITALS,
  GUIDANCE_STEPS,
  MEDICATIONS,
  URGENCY_LABEL,
  analyzeSymptoms,
  buildSlots,
  mockApi
}
