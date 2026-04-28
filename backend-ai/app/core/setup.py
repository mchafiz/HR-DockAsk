from llama_index.core import Settings
from llama_index.llms.openai_like import OpenAILike
from app.core.embedding import LMStudioEmbedding
from app.config import settings as cfg


def init_llamaindex() -> None:
    Settings.llm = OpenAILike(
        model=cfg.llm_model,
        api_base=cfg.llm_base_url,
        api_key="not-needed",
        is_chat_model=True,
        max_tokens=2048,
    )
    Settings.embed_model = LMStudioEmbedding(
        model=cfg.embedding_model,
        api_base=cfg.llm_base_url,
    )
    Settings.chunk_size = 512
    Settings.chunk_overlap = 50
