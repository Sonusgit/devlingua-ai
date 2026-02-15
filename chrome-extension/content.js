// content.js - Runs on every webpage

console.log("✅ DevLingua AI content script loaded");

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === "GET_SELECTED_TEXT") {
        const selectedText = window.getSelection().toString().trim();
        sendResponse({ text: selectedText });
    }
    
    return true;
});

// Optional: Add keyboard shortcut to trigger AI explanation
document.addEventListener('keydown', (e) => {
    // Ctrl+Shift+E or Cmd+Shift+E
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'E') {
        const selectedText = window.getSelection().toString().trim();
        
        if (selectedText) {
            e.preventDefault();
            
            // Send to background for analysis
            chrome.runtime.sendMessage({
                type: "ANALYZE_TEXT",
                text: selectedText,
                isError: false
            }, (response) => {
                if (response && response.success) {
                    // Response will be shown via background.js injection
                    console.log("✅ Analysis complete");
                } else {
                    console.error("❌ Analysis failed:", response?.error);
                }
            });
        }
    }
});

console.log("💡 Tip: Select text and press Ctrl+Shift+E (or Cmd+Shift+E on Mac) for quick explanation!");