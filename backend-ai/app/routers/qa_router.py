from fastapi import APIRouter
from pydantic import BaseModel, Field
from app.services.retrieval import answer_question

router = APIRouter()


class QueryRequest(BaseModel):
    question: str = Field(max_length=500)
    top_k: int = Field(default=5, ge=1, le=10)


class QueryResponse(BaseModel):
    answer: str
    sources: list[dict]


@router.post("/", response_model=QueryResponse)
def query(req: QueryRequest):
    return answer_question(req.question, req.top_k)
