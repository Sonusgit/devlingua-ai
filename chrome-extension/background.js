// background.js - Service Worker for Chrome Extension

const API_URL = "http://127.0.0.1:5000/analyze";

// Install event - Create context menu
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "explainAI",
        title: "📘 Explain with DevLingua AI",
        contexts: ["selection"]
    });
    
    console.log("✅ DevLingua AI extension installed!");
});

// Context menu click handler
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "explainAI" && info.selectionText) {
        handleTextAnalysis(info.selectionText, tab.id);
    }
});

// Message listener for popup and content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === "ANALYZE_TEXT") {
        analyzeWithAPI(request.text, request.isError)
            .then(response => sendResponse({ success: true, data: response }))
            .catch(error => sendResponse({ success: false, error: error.message }));
        
        return true; // Keep channel open for async response
    }
    
    if (request.type === "GET_SELECTION") {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            chrome.tabs.sendMessage(
                tabs[0].id,
                { type: "GET_SELECTED_TEXT" },
                (response) => {
                    sendResponse(response || { text: "" });
                }
            );
        });
        
        return true;
    }
});

// Analyze text with API
async function analyzeWithAPI(text, isError = false) {
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                text: text,
                is_error: isError 
            })
        });
        
        if (!response.ok) {
            throw new Error(`API returned ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.status === "error") {
            throw new Error(data.error);
        }
        
        return data;
        
    } catch (error) {
        console.error("API Error:", error);
        
        if (error.message.includes("Failed to fetch")) {
            throw new Error("Cannot connect to DevLingua AI backend. Is it running on localhost:5000?");
        }
        
        throw error;
    }
}

// Handle text analysis from context menu
async function handleTextAnalysis(text, tabId) {
    try {
        const result = await analyzeWithAPI(text, false);
        
        // Inject result into page
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            func: showResultInPage,
            args: [text, result.output]
        });
        
    } catch (error) {
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            func: showErrorInPage,
            args: [error.message]
        });
    }
}

// Function injected into page to show result
function showResultInPage(originalText, aiResponse) {
    // Remove existing modal if any
    const existing = document.getElementById('devlingua-modal');
    if (existing) existing.remove();
    
    // Create modal
    const modal = document.createElement('div');
    modal.id = 'devlingua-modal';
    modal.innerHTML = `
        <div style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 999999;
            display: flex;
            justify-content: center;
            align-items: center;
            font-family: Arial, sans-serif;
        ">
            <div style="
                background: #1e293b;
                color: #e2e8f0;
                padding: 30px;
                border-radius: 15px;
                max-width: 700px;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 10px 40px rgba(0, 255, 136, 0.3);
            ">
                <div style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    padding-bottom: 15px;
                    border-bottom: 2px solid #334155;
                ">
                    <h2 style="margin: 0; color: #00ff88;">🧠 DevLingua AI</h2>
                    <button id="close-modal" style="
                        background: #ef4444;
                        color: white;
                        border: none;
                        padding: 8px 15px;
                        border-radius: 5px;
                        cursor: pointer;
                        font-weight: bold;
                    ">✕ Close</button>
                </div>
                
                <div style="line-height: 1.8; white-space: pre-wrap;">
                    ${formatResponse(aiResponse)}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close button handler
    document.getElementById('close-modal').addEventListener('click', () => {
        modal.remove();
    });
    
    // Click outside to close
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Format response for display
function formatResponse(text) {
    return text
        .replace(/📘 English Line:/g, '<div style="color: #60a5fa; font-weight: bold; font-size: 1.2em; margin-top: 20px;">📘 English Line</div>')
        .replace(/🗣 Hinglish Explanation:/g, '<div style="color: #34d399; font-weight: bold; font-size: 1.2em; margin-top: 20px;">🗣 Hinglish Explanation</div>')
        .replace(/📚 Vocabulary Breakdown:/g, '<div style="color: #fbbf24; font-weight: bold; font-size: 1.2em; margin-top: 20px;">📚 Vocabulary Breakdown</div>')
        .replace(/🧠 Simple Meaning:/g, '<div style="color: #a78bfa; font-weight: bold; font-size: 1.2em; margin-top: 20px;">🧠 Simple Meaning</div>')
        .replace(/💻 Developer Insight:/g, '<div style="color: #f472b6; font-weight: bold; font-size: 1.2em; margin-top: 20px;">💻 Developer Insight</div>')
        .replace(/💡 Code Example \/ Fix:/g, '<div style="color: #fb923c; font-weight: bold; font-size: 1.2em; margin-top: 20px;">💡 Code Example / Fix</div>')
        .replace(/\n-{10,}/g, '<hr style="border: none; height: 1px; background: #334155; margin: 15px 0;">')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g, '<br>');
}

// Error display function
function showErrorInPage(errorMessage) {
    const existing = document.getElementById('devlingua-modal');
    if (existing) existing.remove();
    
    const modal = document.createElement('div');
    modal.id = 'devlingua-modal';
    modal.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: #1e293b;
            color: #fca5a5;
            padding: 20px;
            border-radius: 10px;
            border: 2px solid #ef4444;
            z-index: 999999;
            max-width: 400px;
            box-shadow: 0 5px 20px rgba(239, 68, 68, 0.3);
        ">
            <strong>❌ DevLingua AI Error</strong><br><br>
            ${errorMessage}<br><br>
            <button onclick="this.parentElement.parentElement.remove()" style="
                background: #ef4444;
                color: white;
                border: none;
                padding: 8px 15px;
                border-radius: 5px;
                cursor: pointer;
            ">Close</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    setTimeout(() => {
        if (modal.parentElement) modal.remove();
    }, 10000);
}

console.log("🚀 DevLingua AI background service worker ready!");