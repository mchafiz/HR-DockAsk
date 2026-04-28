from llama_index.core import VectorStoreIndex, StorageContext
from llama_index.core.retrievers import VectorIndexRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.core.response_synthesizers import get_response_synthesizer
from sentence_transformers import CrossEncoder
from app.core.vectorstore import get_vector_store

_SYSTEM_PROMPT = (
    "You are an HR assistant. Answer ONLY using the provided context. "
    "If the answer is not in the context, say: 'I don't have that information in the uploaded documents.' "
    "Do not make up answers. Be concise."
)

# Loaded once at startup — avoids re-downloading the model per request
_cross_encoder = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")


def answer_question(question: str, top_k: int = 5) -> dict:
    vector_store = get_vector_store()
    storage_context = StorageContext.from_defaults(vector_store=vector_store)
    index = VectorStoreIndex.from_vector_store(vector_store, storage_context=storage_context)

    # Step 1: broad vector retrieval
    retriever = VectorIndexRetriever(index=index, similarity_top_k=max(top_k * 2, 10))
    candidate_nodes = retriever.retrieve(question)

    # Step 2: cross-encoder reranking
    if candidate_nodes:
        pairs = [(question, node.node.get_content()) for node in candidate_nodes]
        rerank_scores = _cross_encoder.predict(pairs)
        reranked = sorted(
            zip(rerank_scores, candidate_nodes),
            key=lambda x: float(x[0]),
            reverse=True,
        )
        top_nodes = [node for _, node in reranked[:3]]
        # Replace scores with rerank scores for source attribution
        for score, node in reranked[:3]:
            node.score = float(score)
    else:
        top_nodes = []

    # Step 3: synthesize answer from reranked top nodes
    synthesizer = get_response_synthesizer(response_mode="compact")
    query_engine = RetrieverQueryEngine(
        retriever=retriever,
        response_synthesizer=synthesizer,
    )
    response = synthesizer.synthesize(question, nodes=top_nodes)

    # Deduplicate by document_id — keep highest rerank score per document
    seen = {}
    for node in top_nodes:
        doc_id = node.metadata.get("document_id")
        score = round(float(node.score or 0), 4)
        if doc_id not in seen or score > seen[doc_id]["score"]:
            seen[doc_id] = {
                "document_id": doc_id,
                "page": node.metadata.get("page") or node.metadata.get("page_label"),
                "score": score,
            }

    all_sources = sorted(seen.values(), key=lambda x: x["score"], reverse=True)
    sources = all_sources[:1]

    return {"answer": str(response), "sources": sources}
