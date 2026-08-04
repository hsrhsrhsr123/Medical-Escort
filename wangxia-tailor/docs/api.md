# 接口文档(前后端对齐依据)

- 统一前缀:`/api`,本地开发 baseURL:`http://127.0.0.1:8000/api`
- 统一响应:`{"code": 0, "msg": "ok", "data": ...}`;`code != 0` 为业务/参数错误,`msg` 可直接 toast
- 用户侧鉴权:`Authorization: Bearer <token>`(token 由 `/auth/wx-login` 签发,30 天有效)
- 店主侧鉴权:`X-Admin-Token: <ADMIN_TOKEN 环境变量>`
- 小程序端映射:`miniprogram/utils/request.ts` 的 `api.*`,mock 实现 `utils/mock.ts` 与本文档返回结构一致

在线调试:启动后端后打开 `http://127.0.0.1:8000/docs`。

---

## 认证与用户

### POST /api/auth/wx-login

小程序 `wx.login` 拿 code 换 token。`AUTH_MOCK=true` 时任意 code 均返回测试用户。

```jsonc
// 请求
{ "code": "0a3Xxx..." }
// 响应 data
{
  "token": "eyJhbGciOi...",
  "user": { "id": 1, "nickname": "测试用户", "avatar": "", "phone": "13800001234" }
}
```

### GET /api/me → `data: user`

### PATCH /api/me

```jsonc
{ "nickname": "张女士", "avatar": "https://..." }   // 均可选
```

---

## 尺寸档案 /api/measurements

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/measurements | 列表(默认档案在前) |
| POST | /api/measurements | 新建 |
| PUT | /api/measurements/{id} | 更新(整条覆盖) |
| DELETE | /api/measurements/{id} | 删除 |

```jsonc
// POST/PUT 请求体;响应 data 为单条(多 id 字段)
{
  "label": "本人-西装",
  "height": 170, "weight": 62, "shoulder": 44, "bust": 96,
  "waist": 78, "hip": 98, "sleeve": 58, "pant_length": 100,   // 均可空
  "remark": "习惯合身偏修身",
  "is_default": true      // true 时服务端自动清除其他默认
}
```

## 收货地址 /api/addresses

同尺寸档案的 CRUD 四件套。

```jsonc
{
  "receiver": "张女士", "phone": "13800001234",
  "province": "江苏省", "city": "南京市", "district": "秦淮区",
  "detail": "太平南路 88 号 601", "is_default": true
}
```

手机号后端正则校验 `^1[3-9]\d{9}$`。

---

## 价目与案例

### GET /api/services?category=custom|alter|care(可省略)

```jsonc
// data: 数组,按 sort 排序,仅 active=true
[{ "id": 2, "category": "custom", "name": "西装定制", "base_price": 2680.0, "price_note": "半麻衬工艺起,含两次试穿修改" }]
```

### GET /api/cases / GET /api/cases/{id}

```jsonc
{ "id": 1, "title": "深灰全麻衬西装定制", "cover": "", "images": ["", "", ""], "description": "...", "category": "custom" }
```

> 注:小程序 mock 数据里案例另有 `cover_color` / `image_colors` 字段用于色块占位,属前端展示层字段,后端不存储;真实图片上线后 cover/images 填 URL 即可。

---

## 订单

### POST /api/orders

```jsonc
{
  "category": "custom",              // custom/alter/care;alter、care 必须 images ≥ 1
  "images": ["https://.../a.jpg"],   // ≤9 张
  "size_mode": "profile",            // profile/manual/appointment/none(care 传 none)
  "measurement_id": 1,               // size_mode=profile 时必填
  "manual": { "height": 170, "waist": 78 },   // size_mode=manual 时必填(至少一项)
  "remark": "西装收腰 2cm",           // ≤200 字
  "expect_date": "2026-08-10",
  "pickup_type": "express",          // store/express
  "address_id": 1                    // express 时必填
}
```

```jsonc
// 响应 data(GET /api/orders/{id} 同构)
{
  "id": 1, "order_no": "WX2608041234",
  "category": "custom", "status": "pending",
  "images": [], 
  "measurement_snapshot": { "label": "本人-西装", "height": 170, ... },  // 或 {"mode":"appointment"} 或 null
  "remark": "西装收腰 2cm", "quote_price": null, "pay_status": "unpaid",
  "expect_date": "2026-08-10", "pickup_type": "express",
  "address_snapshot": { "receiver": "张女士", ... },
  "created_at": "2026-08-04 12:00:00",
  "status_logs": [
    { "from_status": null, "to_status": "pending", "note": "订单创建", "created_at": "2026-08-04 12:00:00" }
  ]
}
```

### GET /api/orders?status=pending,quoted(逗号分隔多值,可省略)
### GET /api/orders/{id}
### POST /api/orders/{id}/confirm — 用户确认报价,`quoted → confirmed`
### POST /api/orders/{id}/cancel — 仅 `pending/quoted` 可取消

非法状态迁移返回 `409`。

---

## 量体预约

### GET /api/appointments/slots?date=2026-08-06

```jsonc
// data:固定 9 格,每格容量 1 组
[
  { "time_slot": "10:00-11:00", "full": false },
  ...
  { "time_slot": "18:00-19:00", "full": true }
]
```

### POST /api/appointments

```jsonc
{ "date": "2026-08-06", "time_slot": "15:00-16:00", "category": "custom", "name": "张女士", "phone": "13800001234" }
```

已满时段返回 409。

### GET /api/appointments — 我的预约(倒序)
### POST /api/appointments/{id}/cancel — 仅 booked 可取消

---

## 上传(COS 预签名桩)

### POST /api/upload/presign

```jsonc
// 请求
{ "filename": "coat.jpg" }
// 响应 data(MVP 为 mock URL)
{
  "upload_url": "https://mock-cos.example.com/upload/orders/1/ab12....jpg",
  "file_url": "https://mock-cos.example.com/files/orders/1/ab12....jpg"
}
```

正式实现要点写在 `server/app/routers/upload.py` 注释中(cos-python-sdk-v5 预签名 PUT、key 规范、CORS、合法域名)。

---

## 店主管理侧(Header:`X-Admin-Token`)

### GET /api/admin/orders?status=pending(可逗号多值/省略)

data 为订单数组,比用户侧多 `user_id` 字段。

### PATCH /api/admin/orders/{id}

```jsonc
{ "status": "processing", "quote_price": 2680, "note": "含两次试穿" }   // 三者均可选
```

- 只传 `quote_price` 且订单在 `pending`:自动迁移到 `quoted`,log 记"店主报价 ¥xx"
- 传 `status`:按状态机推进(`confirmed→processing→ready/shipped→done`),非法迁移 409
- `note` 写入状态日志

```bash
# curl 示例
curl -H "X-Admin-Token: dev-admin-token" "http://127.0.0.1:8000/api/admin/orders?status=pending"
curl -X PATCH -H "X-Admin-Token: dev-admin-token" -H "Content-Type: application/json" \
     -d '{"quote_price": 2680}' http://127.0.0.1:8000/api/admin/orders/1
```

### GET /api/admin/appointments?date=2026-08-06(可省略)
### PATCH /api/admin/appointments/{id}

```jsonc
{ "status": "done" }   // booked/done/canceled
```

---

## 错误码约定

| HTTP / code | 场景 |
|---|---|
| 401 | 未登录 / token 失效(前端清 token 后重新 wx-login) |
| 403 | 管理口令错误 |
| 404 | 资源不存在或不属于当前用户 |
| 409 | 状态冲突(非法状态迁移、时段已满) |
| 422 | 参数校验失败(msg 为首条错误描述) |
