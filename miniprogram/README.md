# 医疗陪诊助手 · 微信小程序

为老年人及其子女设计的就医陪诊小程序，对接本项目的 FastAPI 后端，提供症状分析、预约挂号、就医指导与用药提醒等功能。

## 功能

| 页面 | 说明 | 对接接口 |
| --- | --- | --- |
| 首页 | 功能入口、紧急呼叫 120 | — |
| 症状分析 | 输入症状，AI 推荐就诊科室与紧急程度 | `POST /api/appointments/analyze-symptoms` |
| 预约挂号 | 搜索医院、选择号源、创建预约 | `GET /api/appointments/hospitals`、`/slots`、`POST /api/appointments/` |
| 我的预约 | 查看/取消预约、跳转就医指导 | `GET /api/appointments/user/{id}/appointments`、`PUT .../cancel` |
| 就医指导 | 就医流程分步引导与重要提醒 | `GET /api/guidance/appointment/{id}/full`、`/steps` |
| 用药提醒 | 录入药品并生成用药时间表 | `POST /api/medications/reminders` |
| 被陪诊人 | 家属管理多位老人、切换当前陪诊对象 | `GET/POST /api/users/{id}/patients`、`DELETE /api/users/patients/{id}` |
| 我的 | 微信一键登录、个人信息登记/编辑、健康档案 | `POST /api/users/wx-login`、`POST /api/users/`、`PUT /api/users/{id}` |

## 目录结构

```
miniprogram/
├── app.js / app.json / app.wxss   # 全局逻辑、路由与样式
├── project.config.json            # 开发者工具项目配置
├── sitemap.json
├── utils/
│   ├── request.js                 # wx.request 的 Promise 封装
│   └── api.js                     # 后端接口集合
└── pages/
    ├── index/        首页
    ├── symptom/      症状分析
    ├── hospital/     预约挂号
    ├── appointment/  我的预约
    ├── guidance/     就医指导
    ├── medication/   用药提醒
    └── profile/      我的
```

## 本地运行

1. 先启动后端服务（默认 `http://localhost:8000`）：
   ```bash
   bash start.sh
   ```
2. 用 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) 打开 `miniprogram/` 目录。
3. 由于使用 `localhost` 调试，在工具的 **详情 → 本地设置** 中勾选
   「**不校验合法域名、web-view、TLS 版本以及 HTTPS 证书**」。
4. 编译预览即可。首次使用请先在「我的」页面登记个人信息。

## 微信登录

「我的」页面支持 **微信一键登录**：

1. 前端调用 `wx.login()` 获取临时凭证 `code`，连同稳定设备标识 `mock_id`
   一起发送给后端 `POST /api/users/wx-login`。
2. 后端用 `code` 调用微信 `jscode2session` 换取 `openid`，按 `openid`
   自动注册或登录用户，返回用户信息。
3. 首次登录的用户会被引导补全姓名、手机号、健康档案等资料（`PUT /api/users/{id}`）。

**开发模式**：当后端未配置 `WX_APPID` / `WX_SECRET` 时，会自动启用「模拟登录」，
用前端的 `mock_id` 作为 openid，因此无需真实小程序凭证即可在开发者工具中完整体验登录流程。

**正式环境**：在后端 `.env` 中填入 `WX_APPID` 和 `WX_SECRET`（小程序后台获取），
即可切换为真实微信登录。

## 家属管理多位老人

微信登录的账号即「家属（监护人）」。在「被陪诊人」页面，家属可以添加并管理多位老人
（如父亲、母亲），并随时**切换当前被陪诊人**。切换后，症状分析、预约挂号、用药提醒、
我的预约等功能都会作用于当前选中的老人。

- 数据模型：被陪诊人复用 `users` 表，通过自关联字段 `guardian_id` 挂在家属账号下，
  这样预约、用药等记录可直接复用 `user_id`。
- 当前选中的被陪诊人缓存在小程序本地（`activePatient`），并在首页 / 我的预约页顶部展示。
- 若家属未添加任何被陪诊人，相关功能会回退为针对家属本人。

## 配置说明

- 后端地址在 `app.js` 的 `globalData.baseUrl` 中配置。
- 正式发布前，需把后端部署到 HTTPS 域名，并在
  微信公众平台「开发管理 → 开发设置 → 服务器域名」中将该域名加入 **request 合法域名**。
- `project.config.json` 中的 `appid` 当前为测试号 `touristappid`，
  发布前请替换为你自己的小程序 AppID。

## 备注

本系统提供的建议仅供参考，不能替代专业医生的诊断。紧急情况请立即拨打 120 或前往医院急诊。
