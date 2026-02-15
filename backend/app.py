# app.py - Main Flask application

from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import model_loader
import formatter
from config import DEBUG

app = Flask(__name__)
CORS(app)  # Enable CORS for Chrome Extension

@app.route("/")
def home():
    """Home page with UI"""
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    """
    Main API endpoint for text analysis
    
    Request JSON:
    {
        "text": "string",
        "is_error": bool (optional),
        "features": {} (optional)
    }
    """
    try:
        data = request.json
        
        if not data or "text" not in data:
            return jsonify({
                "error": "No text provided",
                "status": "error"
            }), 400
        
        user_text = data.get("text", "").strip()
        is_error = data.get("is_error", False)
        features = data.get("features", None)
        
        if not user_text:
            return jsonify({
                "error": "Empty text provided",
                "status": "error"
            }), 400
        
        # Get AI response
        raw_response = model_loader.analyze_text(user_text, is_error)
        
        # Check for errors
        if raw_response.startswith("Error:"):
            return jsonify({
                "error": raw_response,
                "status": "error"
            }), 500
        
        # Format response
        sections = formatter.format_response(raw_response, features)
        display_text = formatter.create_display_text(sections)
        
        return jsonify({
            "status": "success",
            "input": user_text,
            "output": display_text,
            "sections": sections,
            "raw": raw_response if DEBUG else None
        })
        
    except Exception as e:
        return jsonify({
            "error": f"Server error: {str(e)}",
            "status": "error"
        }), 500

@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint"""
    try:
        # Try to ping Ollama
        import requests
        from config import OLLAMA_URL
        
        test_url = OLLAMA_URL.replace("/api/generate", "/api/tags")
        response = requests.get(test_url, timeout=5)
        
        ollama_status = "running" if response.status_code == 200 else "error"
    except:
        ollama_status = "not running"
    
    return jsonify({
        "status": "healthy",
        "ollama": ollama_status,
        "message": "DevLingua AI Backend is running!"
    })

@app.route("/config", methods=["GET"])
def get_config():
    """Get current configuration"""
    from config import DEFAULT_FEATURES, MODEL_NAME
    
    return jsonify({
        "model": MODEL_NAME,
        "features": DEFAULT_FEATURES
    })

if __name__ == "__main__":
    print("🚀 Starting DevLingua AI Backend...")
    print("📡 Local: http://127.0.0.1:5000")
    print("📡 Network: http://0.0.0.0:5000")
    print("🧠 Ollama Model: Using 'phi'")
    print("\n✅ Make sure Ollama is running: ollama serve")
    print("✅ Make sure model is pulled: ollama pull phi\n")
    
    app.run(
        host="127.0.0.1",  # Changed from 0.0.0.0 to localhost only
        port=5000,
        debug=DEBUG,
        threaded=True
    )