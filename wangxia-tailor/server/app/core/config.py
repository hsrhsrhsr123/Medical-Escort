from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """环境变量配置,见 .env.example"""

    database_url: str = "sqlite:///./wangxia.db"

    jwt_secret: str = "dev-secret-change-me"
    jwt_expire_minutes: int = 43200  # 30 天

    auth_mock: bool = True
    admin_token: str = "dev-admin-token"

    wx_appid: str = ""
    wx_secret: str = ""

    cos_secret_id: str = ""
    cos_secret_key: str = ""
    cos_bucket: str = ""
    cos_region: str = "ap-nanjing"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
