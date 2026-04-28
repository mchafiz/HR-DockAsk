from typing import List
from pydantic import PrivateAttr
from openai import OpenAI
from llama_index.core.embeddings import BaseEmbedding


class LMStudioEmbedding(BaseEmbedding):
    """Embedding via LM Studio OpenAI-compatible endpoint — bypasses model name enum."""

    _client: OpenAI = PrivateAttr()
    _model_name: str = PrivateAttr()

    def __init__(self, model: str, api_base: str, **kwargs):
        super().__init__(**kwargs)
        self._model_name = model
        self._client = OpenAI(base_url=api_base, api_key="not-needed")

    def _embed(self, text: str) -> List[float]:
        return self._client.embeddings.create(
            input=[text], model=self._model_name
        ).data[0].embedding

    def _get_query_embedding(self, query: str) -> List[float]:
        return self._embed(query)

    def _get_text_embedding(self, text: str) -> List[float]:
        return self._embed(text)

    async def _aget_query_embedding(self, query: str) -> List[float]:
        return self._embed(query)

    async def _aget_text_embedding(self, text: str) -> List[float]:
        return self._embed(text)
