# 数据库表结构说明

数据库:MySQL 8(本地开发可用 SQLite 兜底,模型写法两者兼容)。
模型代码:`server/app/models/__init__.py`。JSON 字段在 MySQL 落原生 JSON、SQLite 落 TEXT;金额用 `DECIMAL(10,2)`;时间统一存 UTC。

## users(用户)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| openid | VARCHAR(64) UNIQUE | 微信 openid,`AUTH_MOCK` 模式下为 `mock-openid-001` |
| nickname | VARCHAR(64) | 昵称(合规方式采集:`input type="nickname"`) |
| avatar | VARCHAR(512) | 头像 URL(合规方式采集:`open-type="chooseAvatar"`) |
| phone | VARCHAR(20) | 手机号(用户手动填写,不走 getPhoneNumber) |
| created_at | DATETIME | |

## measurements(尺寸档案)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| user_id | INT FK→users | |
| label | VARCHAR(64) | 档案名,如"本人-西装" |
| height / weight / shoulder / bust / waist / hip / sleeve / pant_length | DECIMAL(5,1) NULL | 身高/体重/肩宽/胸围/腰围/臀围/袖长/裤长,单位 cm(体重 kg),允许留空 |
| remark | VARCHAR(255) | 备注 |
| is_default | BOOL | 同一用户仅一条为 true(写入时服务端清除其他默认) |
| created_at | DATETIME | |

## addresses(收货地址)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| user_id | INT FK→users | |
| receiver / phone | VARCHAR | 收件人 / 手机号(后端正则校验) |
| province / city / district / detail | VARCHAR | 省市区 + 详细地址 |
| is_default | BOOL | 同 measurements |

## services(价目)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| category | VARCHAR(16) | `custom`(定制)/ `alter`(改衣)/ `care`(护理) |
| name | VARCHAR(64) | 项目名,如"西装定制" |
| base_price | DECIMAL(10,2) | 起价 |
| price_note | VARCHAR(255) | 价格说明 |
| sort | INT | 排序 |
| active | BOOL | 下架用 false,不物理删除 |

## cases(定制案例)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| title | VARCHAR(128) | 标题 |
| cover | VARCHAR(512) | 封面图 URL(MVP 为空,前端色块占位) |
| images | JSON | 图片 URL 数组 |
| description | TEXT | 描述 |
| category | VARCHAR(16) | 同 services.category |
| sort | INT | |

## orders(订单)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| order_no | VARCHAR(20) UNIQUE | 服务端生成:`WX + yyMMdd + 4位随机`,如 `WX2608041234`,冲突重试 |
| user_id | INT FK→users | |
| category | VARCHAR(16) | custom / alter / care |
| status | VARCHAR(16) | 见下方状态机 |
| images | JSON | 衣物照片 URL 数组(为 AI 款式分析预留原始数据) |
| measurement_snapshot | JSON NULL | 尺寸快照:档案模式=档案整条拷贝;手填=键值对;预约量体=`{"mode":"appointment"}`。下单即冻结,不随档案修改变化;结构开放,为 AI 量体扩展留空间 |
| remark | VARCHAR(255) | 用户备注(≤200 字) |
| quote_price | DECIMAL(10,2) NULL | 店主报价,报价前为 NULL |
| pay_status | VARCHAR(16) | `unpaid` / `offline_paid`。**预留字段**,MVP 不接微信支付,走到店付/线下收款 |
| expect_date | DATE | 期望完成时间(前端限制最早 3 天后) |
| pickup_type | VARCHAR(16) | `store` 到店自取 / `express` 顺丰寄回 |
| address_snapshot | JSON NULL | 寄回时的地址快照(冻结,不随地址簿变化) |
| created_at / updated_at | DATETIME | |

## order_status_logs(订单状态日志)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| order_id | INT FK→orders | |
| from_status | VARCHAR(16) NULL | NULL 表示订单创建 |
| to_status | VARCHAR(16) | |
| note | VARCHAR(255) | 如"店主报价 ¥2680" |
| created_at | DATETIME | |

**每次状态变更必写一条 log**,前端订单详情的时间线直接渲染该表。

## appointments(量体预约)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT PK | |
| user_id | INT FK→users | |
| date | DATE | 预约日期 |
| time_slot | VARCHAR(16) | 九个时段之一:`10:00-11:00` … `18:00-19:00`,每时段容量 1 组 |
| category | VARCHAR(16) | custom / alter / care |
| name / phone | VARCHAR | 预约人姓名 / 手机号 |
| status | VARCHAR(16) | `booked` 已预约 / `done` 已完成 / `canceled` 已取消 |
| created_at | DATETIME | |

## 订单状态机

```
                    店主报价              用户确认
  ┌─────────┐   (quote_price)   ┌────────┐        ┌───────────┐      ┌────────────┐
  │ pending │ ────────────────▶ │ quoted │ ─────▶ │ confirmed │ ───▶ │ processing │
  └────┬────┘                   └───┬────┘        └───────────┘      └─────┬──────┘
       │                            │                                      │
       │ 用户/店主取消               │ 用户/店主取消              ┌─────────┴─────────┐
       ▼                            ▼                           ▼(到店自取)         ▼(顺丰寄回)
  ┌──────────┐                ┌──────────┐               ┌───────┐            ┌─────────┐
  │ canceled │                │ canceled │               │ ready │            │ shipped │
  └──────────┘                └──────────┘               └───┬───┘            └────┬────┘
                                                            └───────┬──────────────┘
                                                                    ▼
                                                                ┌──────┐
                                                                │ done │
                                                                └──────┘
```

```mermaid
stateDiagram-v2
    [*] --> pending: 用户提交订单
    pending --> quoted: 店主报价
    quoted --> confirmed: 用户确认
    confirmed --> processing: 开始制作
    processing --> ready: 完成·待取衣
    processing --> shipped: 完成·顺丰寄出
    ready --> done
    shipped --> done
    pending --> canceled: 取消
    quoted --> canceled: 取消
```

迁移白名单在 `models/__init__.py` 的 `ORDER_TRANSITIONS`,后端强校验(非法迁移返回 409),用户侧仅开放 `quoted→confirmed`(确认)与 `pending/quoted→canceled`(取消),其余由店主管理接口推进。
