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
| 我的 | 个人信息登记/登录、健康档案 | `POST /api/users/`、`GET /api/users/phone/{phone}` |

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

## 配置说明

- 后端地址在 `app.js` 的 `globalData.baseUrl` 中配置。
- 正式发布前，需把后端部署到 HTTPS 域名，并在
  微信公众平台「开发管理 → 开发设置 → 服务器域名」中将该域名加入 **request 合法域名**。
- `project.config.json` 中的 `appid` 当前为测试号 `touristappid`，
  发布前请替换为你自己的小程序 AppID。

## 备注

本系统提供的建议仅供参考，不能替代专业医生的诊断。紧急情况请立即拨打 120 或前往医院急诊。
