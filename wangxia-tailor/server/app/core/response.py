from typing import Any


def ok(data: Any = None, msg: str = "ok") -> dict:
    """统一响应包装:{code, msg, data},code=0 表示成功"""
    return {"code": 0, "msg": msg, "data": data}
