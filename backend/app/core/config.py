from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "AADHAAR Backend"
    debug: bool = True
    database_url: str = "sqlite:///./aadhaar.db"


settings = Settings()
