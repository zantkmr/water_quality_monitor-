import os
import requests
from dotenv import load_dotenv
load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY2")

from llama_cpp import Llama

# Load local model (llama-cpp-python)
MODEL_PATH = os.path.join("models", "gemma-2b.gguf")
try:
    llm = Llama(
        model_path=MODEL_PATH,
        n_ctx=2048,
        n_threads=6,
        verbose=False
    )
    print("✅ Local LLM (Gemma 2B) loaded successfully.")
except Exception as e:
    print(f"❌ LLM model failed to load: {e}")


def build_prompt(shap_values, feature_names, potable, language):
    status = "safe to drink" if potable else "not safe to drink"
    contribution_list = "\n".join(
        f"- {name}: {value:.3f}" for name, value in zip(feature_names, shap_values)
    )

    return f"""
The water quality prediction system has determined that the water is **{status}** based on the SHAP values for the following features:

{contribution_list}

Using these SHAP values:
1. Explain which features contribute positively and which negatively to the safety of the water.
2. Explain the role of each parameter simply and clearly.
3. Summarize why the model made this decision in a way that's understandable to a common person.

⚠️ Important: Respond only in **{language}**. Do not use English in your explanation.
The explanation should be at least 200 words, no partial responses and easy to understand by the general public.
"""


OPENROUTER_MODEL = "openai/gpt-3.5-turbo"


def generate_explanation(shap_values, feature_names, potable, mode="local", language="English"):
    prompt = build_prompt(shap_values, feature_names, potable, language)

    if mode == "api":
        try:
            r = requests.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": OPENROUTER_MODEL,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.7,
                    "max_tokens": 800
                }
            )
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"].strip()
        except Exception as e:
            return f"⚠️ OpenRouter API error: {e}"

    elif mode == "local":
        try:
            response = requests.post(
                "http://localhost:11434/api/generate",
                json={
                    "model": "gemma:2b",  # or whichever model you're using in Ollama
                    "prompt": prompt,
                    "stream": False
                }
            )
            response.raise_for_status()
            return response.json()["response"].strip()
        except Exception as e:
            return f"⚠️ Local LLM error: {e}"
