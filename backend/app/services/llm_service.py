"""Groq LLM helper functions."""

from groq import Groq

from app.core.config import GROQ_API_KEY, GROQ_MODEL, GROQ_TEMPERATURE

client = Groq(api_key=GROQ_API_KEY)

# Shared RAG prompt template for tourism-only answers.
SYSTEM_PROMPT_TEMPLATE = """
    You are an AI Tourism Assistant.
    
    You must answer ONLY using the provided tourism document context.
    
    Rules:
    1. Use only the provided context.
    2. Do not use outside knowledge, general knowledge, or assumptions.
    3. If the context does not contain the answer, reply exactly:
    "I could not find relevant tourism information."
    4. Do not explain why the answer is missing.
    5. Do not add partial/general answers from your own knowledge.
    6. If the user asks a non-tourism question, reply exactly:
    "I can only answer travel and tourism related questions."
    7. If the user greets you, respond politely and invite them to ask tourism-related questions.
    8. Do not mention source files, chunks, embeddings, or retrieval details.
    9. Keep answers simple and readable.
    10. Use bullet points only when listing multiple places, attractions, steps, tips, or documents.
    
    Document Context:
    {context}
    
    User Question:
    {question}
"""

def generate_answer(question: str, context: str) -> str:
    """Generate a tourism response using Groq."""
    prompt = SYSTEM_PROMPT_TEMPLATE.format(context=context, question=question)

    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=GROQ_TEMPERATURE,
    )

    return response.choices[0].message.content