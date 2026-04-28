from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.core.setup import init_llamaindex
from app.routers.index_router import router as index_router
from app.routers.qa_router import router as qa_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_llamaindex()  # loads embedding model from HuggingFace (cached after first run)
    yield


app = FastAPI(title="DocAsk AI Service", lifespan=lifespan)

app.include_router(index_router, prefix="/index", tags=["indexing"])
app.include_router(qa_router, prefix="/qa", tags=["qa"])


@app.get("/health")
def health():
    return {"status": "ok"}
