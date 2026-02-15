# model_loader.py - Handles Ollama model interactions

import requests
from config import OLLAMA_URL, MODEL_NAME, MODEL_OPTIONS, REQUEST_TIMEOUT

def build_prompt(text, is_error=False):
    """
    Builds structured prompt for different scenarios
    """
    if is_error:
        prompt = f"""You are DevLingua AI - a developer's learning assistant.

Analyze this programming error and provide a structured explanation:

ERROR/CODE:
{text}

Provide response in this EXACT format:

📘 English Line:
[Original error/code]

🗣 Hinglish Explanation:
[Natural spoken style explanation mixing Hindi and English - like talking to a friend]

📚 Vocabulary Breakdown:
[List technical terms with simple meanings]
- term = meaning
- term = meaning

🧠 Simple Meaning:
[Explain in 1-2 simple lines what's happening]

💻 Developer Insight:
[Why this happens? Common mistakes? Where used?]

🛠 Fix/Solution:
[Provide code example or solution]

Keep explanations clear, practical, and beginner-friendly."""

    else:
        prompt = f"""You are DevLingua AI - a developer's learning assistant.

Explain this programming concept/documentation clearly:

TEXT:
{text}

Provide response in this EXACT format:

📘 English Line:
[Original text]

🗣 Hinglish Explanation:
[Natural spoken style explanation mixing Hindi and English - like talking to a friend]

📚 Vocabulary Breakdown:
[List technical terms with simple meanings]
- term = meaning
- term = meaning

🧠 Simple Meaning:
[Explain in 1-2 simple lines]

💻 Developer Insight:
[Why important? Where used? Real-world context?]

💡 Example:
[Provide a simple code example if relevant]

Keep explanations clear, practical, and beginner-friendly."""

    return prompt


def query_ollama(prompt):
    """
    Sends request to Ollama and returns response
    """
    try:
        payload = {
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": MODEL_OPTIONS
        }
        
        response = requests.post(
            OLLAMA_URL, 
            json=payload, 
            timeout=REQUEST_TIMEOUT
        )
        
        if response.status_code == 200:
            return response.json().get("response", "")
        else:
            return f"Error: Ollama returned status {response.status_code}"
            
    except requests.exceptions.ConnectionError:
        return "Error: Cannot connect to Ollama. Is it running? (ollama serve)"
    except requests.exceptions.Timeout:
        return "Error: Request timed out. Try again."
    except Exception as e:
        return f"Error: {str(e)}"


def analyze_text(text, is_error=False):
    """
    Main function to analyze text using Ollama
    """
    prompt = build_prompt(text, is_error)
    response = query_ollama(prompt)
    return response