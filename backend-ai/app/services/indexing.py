import os
import tempfile
from minio import Minio
from pypdf import PdfReader
from sqlalchemy import create_engine, text
from llama_index.core import VectorStoreIndex, StorageContext
from llama_index.core.schema import Document
from app.config import settings
from app.core.vectorstore import get_vector_store


def _minio() -> Minio:
    return Minio(
        f"{settings.minio_endpoint}:{settings.minio_port}",
        access_key=settings.minio_access_key,
        secret_key=settings.minio_secret_key,
        secure=settings.minio_secure,
    )


def index_document(document_id: str, minio_key: str) -> int:
    client = _minio()

    with tempfile.TemporaryDirectory() as tmpdir:
        local_path = os.path.join(tmpdir, "doc.pdf")
        client.fget_object(settings.minio_bucket, minio_key, local_path)

        reader = PdfReader(local_path)
        docs = []
        for i, page in enumerate(reader.pages):
            page_text = page.extract_text() or ""
            if not page_text.strip():
                continue
            doc = Document(
                text=page_text,
                # Unique per page so LlamaIndex doesn't deduplicate/overwrite pages
                doc_id=f"{document_id}_p{i + 1}",
                metadata={
                    "document_id": document_id,
                    "minio_key": minio_key,
                    "page": str(i + 1),
                },
            )
            docs.append(doc)

        if not docs:
            return 0

        vector_store = get_vector_store()
        storage_context = StorageContext.from_defaults(vector_store=vector_store)
        VectorStoreIndex.from_documents(docs, storage_context=storage_context, show_progress=False)

    return len(docs)


def delete_document(document_id: str) -> None:
    engine = create_engine(settings.database_url)
    with engine.connect() as conn:
        conn.execute(
            text(
                "DELETE FROM data_llamaindex_embeddings "
                "WHERE (metadata_->>'_node_content')::json->'metadata'->>'document_id' = :doc_id"
            ),
            {"doc_id": document_id},
        )
        conn.commit()
    engine.dispose()
