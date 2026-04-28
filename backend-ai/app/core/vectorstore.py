from functools import lru_cache
from sqlalchemy.engine import make_url
from llama_index.vector_stores.postgres import PGVectorStore
from app.config import settings


@lru_cache(maxsize=1)
def get_vector_store() -> PGVectorStore:
    url = make_url(settings.database_url)
    return PGVectorStore.from_params(
        database=url.database,
        host=url.host,
        port=url.port or 5432,
        user=url.username,
        password=str(url.password),
        table_name="llamaindex_embeddings",
        embed_dim=settings.embed_dim,
    )
