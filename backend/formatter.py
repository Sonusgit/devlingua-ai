# formatter.py - Formats and structures AI responses

import re
from config import DEFAULT_FEATURES

def parse_sections(raw_response):
    """
    Parses the structured response into sections
    """
    sections = {
        "english_line": "",
        "hinglish": "",
        "vocabulary": "",
        "simple_meaning": "",
        "developer_insight": "",
        "code_example": ""
    }
    
    # Extract each section using regex
    patterns = {
        "english_line": r"📘 English Line:\s*(.+?)(?=🗣|$)",
        "hinglish": r"🗣 Hinglish Explanation:\s*(.+?)(?=📚|$)",
        "vocabulary": r"📚 Vocabulary Breakdown:\s*(.+?)(?=🧠|$)",
        "simple_meaning": r"🧠 Simple Meaning:\s*(.+?)(?=💻|$)",
        "developer_insight": r"💻 Developer Insight:\s*(.+?)(?=🛠|💡|$)",
        "code_example": r"(?:🛠 Fix/Solution:|💡 Example:)\s*(.+?)$"
    }
    
    for key, pattern in patterns.items():
        match = re.search(pattern, raw_response, re.DOTALL)
        if match:
            sections[key] = match.group(1).strip()
    
    return sections


def apply_feature_toggles(sections, features=None):
    """
    Applies feature toggles to show/hide sections
    """
    if features is None:
        features = DEFAULT_FEATURES
    
    filtered_sections = {}
    
    for key, value in sections.items():
        if features.get(key, True):  # Default to True if not specified
            filtered_sections[key] = value
    
    return filtered_sections


def format_response(raw_response, features=None):
    """
    Main formatter function
    """
    sections = parse_sections(raw_response)
    filtered_sections = apply_feature_toggles(sections, features)
    return filtered_sections


def create_display_text(sections):
    """
    Creates formatted text for display
    """
    output = ""
    
    if sections.get("english_line"):
        output += "📘 English Line:\n"
        output += "-" * 50 + "\n"
        output += sections["english_line"] + "\n\n"
    
    if sections.get("hinglish"):
        output += "🗣 Hinglish Explanation:\n"
        output += "-" * 50 + "\n"
        output += sections["hinglish"] + "\n\n"
    
    if sections.get("vocabulary"):
        output += "📚 Vocabulary Breakdown:\n"
        output += "-" * 50 + "\n"
        output += sections["vocabulary"] + "\n\n"
    
    if sections.get("simple_meaning"):
        output += "🧠 Simple Meaning:\n"
        output += "-" * 50 + "\n"
        output += sections["simple_meaning"] + "\n\n"
    
    if sections.get("developer_insight"):
        output += "💻 Developer Insight:\n"
        output += "-" * 50 + "\n"
        output += sections["developer_insight"] + "\n\n"
    
    if sections.get("code_example"):
        output += "💡 Code Example / Fix:\n"
        output += "-" * 50 + "\n"
        output += sections["code_example"] + "\n"
    
    return output.strip()