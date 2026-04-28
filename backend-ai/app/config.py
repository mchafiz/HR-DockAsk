from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    llm_base_url: str = "http://host.containers.internal:1234/v1"
    llm_model: str = "local-model"
    # Embedding model served by LM Studio (same base URL, /v1/embeddings)
    embedding_model: str = "text-embedding-multilingual-e5-large-instruct"
    embed_dim: int = 1024
    minio_endpoint: str = "minio"
    minio_port: int = 9000
    minio_access_key: str
    minio_secret_key: str
    minio_bucket: str = "documents"
    minio_secure: bool = False

    class Config:
        env_file = ".env"


settings = Settings()
