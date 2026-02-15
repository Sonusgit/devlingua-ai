# config.py - Configuration for DevLingua AI

# Ollama Settings
OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "phi"  # You can change to "llama2", "mistral", etc.

# Feature Toggles (can be modified via API)
DEFAULT_FEATURES = {
    "english_line": True,
    "hinglish": True,
    "vocabulary": True,
    "simple_meaning": True,
    "developer_insight": True,
    "code_example": True
}

# Model Parameters
MODEL_OPTIONS = {
    "num_predict": 300,  # Increased for detailed explanations
    "temperature": 0.7,
    "top_p": 0.9
}

# Response timeout (seconds)
REQUEST_TIMEOUT = 30

# Debug mode
DEBUG = True