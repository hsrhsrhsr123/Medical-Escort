"""种子数据:python -m app.seed

写入 6 条价目、3 条案例、1 个测试用户(含 2 条尺寸档案、1 个地址)。
可重复执行:已有数据的表跳过。
"""

from sqlalchemy import select

from app.core.db import Base, SessionLocal, engine
from app.models import Address, Case, Measurement, Service, User

SERVICES = [
    dict(category="custom", name="衬衫定制", base_price=680, price_note="含量体与一次试穿修改,面料另议", sort=1),
    dict(category="custom", name="西装定制", base_price=2680, price_note="半麻衬工艺起,含两次试穿修改", sort=2),
    dict(category="custom", name="旗袍定制", base_price=1980, price_note="真丝面料另计,含手工盘扣", sort=3),
    dict(category="alter", name="裤长修改", base_price=40, price_note="普通面料;卷边/暗缝价格不同", sort=4),
    dict(category="alter", name="收腰改身", base_price=120, price_note="西装/大衣类,视工艺复杂度报价", sort=5),
    dict(category="care", name="高端护理", base_price=99, price_note="真丝/羊绒/皮草等精细面料养护", sort=6),
]

CASES = [
    dict(
        title="深灰全麻衬西装定制",
        cover="", images=["", "", ""],
        description="客人用于商务场合的深灰条纹三件套。全麻衬工艺,肩线手工归拔,腰身收顺;两次试穿微调后袖长精确到手腕骨。",
        category="custom", sort=1,
    ),
    dict(
        title="妈妈的真丝旗袍",
        cover="", images=["", ""],
        description="女儿为母亲六十岁生日定制的酒红真丝旗袍。手工盘扣、滚边,量体三次确保端庄合身。",
        category="custom", sort=2,
    ),
    dict(
        title="大衣改身:老款翻新",
        cover="", images=["", "", ""],
        description="十年前的羊绒大衣,肩宽收 2cm、整体收腰改成当下的利落轮廓,旧衣焕新。",
        category="alter", sort=3,
    ),
]


def run() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.scalar(select(Service.id)) is None:
            for s in SERVICES:
                db.add(Service(**s))
            print(f"写入价目 {len(SERVICES)} 条")
        else:
            print("价目已存在,跳过")

        if db.scalar(select(Case.id)) is None:
            for c in CASES:
                db.add(Case(**c))
            print(f"写入案例 {len(CASES)} 条")
        else:
            print("案例已存在,跳过")

        user = db.scalar(select(User).where(User.openid == "mock-openid-001"))
        if user is None:
            user = User(openid="mock-openid-001", nickname="测试用户", avatar="", phone="13800001234")
            db.add(user)
            db.flush()
            db.add(Measurement(
                user_id=user.id, label="本人-西装", height=170, weight=62, shoulder=44,
                bust=96, waist=78, hip=98, sleeve=58, pant_length=100,
                remark="习惯合身偏修身", is_default=True,
            ))
            db.add(Measurement(
                user_id=user.id, label="母亲-旗袍", height=158, weight=55, shoulder=39,
                bust=88, waist=72, hip=92, sleeve=52,
            ))
            db.add(Address(
                user_id=user.id, receiver="张女士", phone="13800001234",
                province="江苏省", city="南京市", district="秦淮区",
                detail="太平南路 88 号 XX 大厦 6 楼 601", is_default=True,
            ))
            print("写入测试用户(openid=mock-openid-001)+ 2 条尺寸档案 + 1 个地址")
        else:
            print("测试用户已存在,跳过")

        db.commit()
        print("seed 完成 ✓")
    finally:
        db.close()


if __name__ == "__main__":
    run()
