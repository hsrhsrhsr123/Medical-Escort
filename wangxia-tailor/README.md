# 王霞制衣 · 微信小程序 MVP

南京裁缝店「王霞制衣」小程序:**服装定制 / 改衣修补 / 服装护理**。
核心流程:在线下单(照片 + 尺寸/约量体)→ 店主报价 → 用户确认 → 制作 → 取衣/寄回;另有独立的到店量体预约。

```
wangxia-tailor/
├── miniprogram/   # 小程序前端:原生 + TypeScript + Less + Vant Weapp(默认 USE_MOCK 假数据,可整体点击走通)
├── server/        # FastAPI + SQLAlchemy 2.0 后端(MySQL 8 / SQLite 兜底)
└── docs/          # api.md 接口文档 · db.md 表结构与状态机
```

---

## 一、前端启动(微信开发者工具)

1. 微信开发者工具 →「导入项目」→ 选择 `wangxia-tailor/miniprogram` 目录(appid 已配置测试号 `touristappid`,可直接用)
2. 安装依赖并构建 npm(Vant Weapp):
   ```bash
   cd wangxia-tailor/miniprogram
   npm install
   ```
   然后在开发者工具菜单:**工具 → 构建 npm**(生成 `miniprogram_npm/`)
3. 若模拟器控制台无报错,即可从首页开始点击走通:下单、预约、订单、档案、地址、案例全流程(默认走 mock 数据,无需后端)

> 注意:`app.json` 中**没有** `"style": "v2"`(Vant Weapp 要求删除,否则组件样式错乱)。
> TypeScript / Less 由开发者工具编译插件直接编译(project.config.json 已开启 `useCompilerPlugins`),无需额外构建步骤。

### mock 与真实后端切换

`miniprogram/utils/request.ts` 顶部:

```ts
export const USE_MOCK = true;                          // ← 改为 false 走真实后端
export const BASE_URL = 'http://127.0.0.1:8000/api';   // ← 真机联调改为局域网 IP / 线上域名
```

切换到真实后端(`USE_MOCK = false`)时需要:

1. 启动后端(见下),`AUTH_MOCK=true` 保持开启,前端 `wx.login` 的任意 code 都能换到测试用户 token
2. 开发者工具「详情 → 本地设置」勾选**不校验合法域名**(本地 http 地址);上线前须在 mp 后台配置 request 合法域名(https)
3. token 流程自动处理:`request.ts` 首次请求前调 `/auth/wx-login` 存 token,401 时清 token 重新登录
4. 正式接微信登录:后端 `.env` 配 `WX_APPID/WX_SECRET` 并把 `AUTH_MOCK` 改为 `false`;图片上传把本地临时路径替换为 `/api/upload/presign` 返回的 COS URL(MVP 为桩)

`api.*` 的函数签名与返回结构在 mock 与真实模式下完全一致(对齐依据:`docs/api.md`)。

---

## 二、后端启动

```bash
cd wangxia-tailor/server
python3 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # 默认 SQLite + AUTH_MOCK=true,可直接跑

python -m app.seed          # 种子数据:6 条价目 + 3 条案例 + 测试用户(可重复执行)
uvicorn app.main:app --reload
```

打开 <http://127.0.0.1:8000/docs> 可调通全部接口。验收链路:

1. `POST /api/auth/wx-login`(任意 code)拿 token → 右上角 Authorize 填 `Bearer <token>`
2. `POST /api/orders` 建单(`expect_date` 填 3 天后)
3. `PATCH /api/admin/orders/{id}`(Header `X-Admin-Token: dev-admin-token`)传 `{"quote_price": 2680}` → 状态自动 `pending → quoted`
4. `POST /api/orders/{id}/confirm` → `confirmed`,状态日志逐条可查

### 使用 MySQL 8

```bash
# .env
DATABASE_URL=mysql+pymysql://root:password@127.0.0.1:3306/wangxia?charset=utf8mb4
```

先 `CREATE DATABASE wangxia CHARACTER SET utf8mb4;`,再执行 seed。模型对 MySQL/SQLite 双兼容(JSON/DECIMAL 字段见 `docs/db.md`)。

---

## 三、设计规范摘要

- 主色深墨绿 `#175E54`(导航/主按钮),辅助色香槟金 `#C9A468`(价格/标签),全部变量在 `miniprogram/styles/tokens.less`
- 卡片圆角 16rpx、主按钮胶囊 44rpx、间距 8 的倍数、字号阶梯 24/28/32/40rpx
- 自定义 tabBar:首页 / 案例价目 / **中央凸起「下单」按钮** / 订单 / 我的

## 四、合规说明

- 头像昵称仅用 `button open-type="chooseAvatar"` + `input type="nickname"` 采集(不使用已废弃的 `wx.getUserInfo/getUserProfile`);手机号一律用户手动填写,不使用 `open-type="getPhoneNumber"`
- 上线前需在 mp 后台「设置 → 服务内容声明 → 用户隐私保护指引」中声明:相册/摄像头(`wx.chooseMedia` 上传衣物照片)、头像、昵称、手机号(表单收集);本项目未调用需 `requiredPrivateInfos` 声明的定位采集接口(`wx.openLocation` 仅展示门店位置,不在声明列表内)
- 订阅消息模板 ID 为占位常量(`pages/appointment/appointment.ts` 的 `REMIND_TMPL_ID`),需在 mp 后台申请后替换
- 所有用户输入后端二次校验(Pydantic);订单号服务端生成

## 五、MVP 明确不做(防过度设计)

微信支付(表留 `pay_status`)、真实 COS 上传(留预签名桩)、订阅消息真实下发(留桩)、积分商城、店主管理后台 UI(先用 `/api/admin/*` + curl)、多端适配、AI 量体/推荐(照片与尺寸均为 JSON + 独立表,已为后续扩展留好结构)。
