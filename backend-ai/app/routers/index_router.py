from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from app.services.indexing import index_document, delete_document

router = APIRouter()


class IndexRequest(BaseModel):
    document_id: str
    minio_key: str


@router.post("/")
def index_doc(req: IndexRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(index_document, req.document_id, req.minio_key)
    return {"message": "indexing started", "document_id": req.document_id}


@router.delete("/{document_id}")
def remove_doc(document_id: str):
    delete_document(document_id)
    return {"message": "removed", "document_id": document_id}
