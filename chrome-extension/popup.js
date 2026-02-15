// popup.js - Handles popup UI interactions

const analyzeBtn = document.getElementById("analyzeBtn");
const explainSelectedBtn = document.getElementById("explainSelectedBtn");
const inputText = document.getElementById("inputText");
const isErrorCheckbox = document.getElementById("isError");
const loader = document.getElementById("loader");
const resultBox = document.getElementById("result");

// Analyze button handler
analyzeBtn.addEventListener("click", async () => {
    const text = inputText.value.trim();
    
    if (!text) {
        showError("Please enter some text to analyze!");
        return;
    }
    
    await analyzeText(text, isErrorCheckbox.checked);
});

// Explain selected text button handler
explainSelectedBtn.addEventListener("click", async () => {
    showLoader();
    
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        chrome.tabs.sendMessage(
            tab.id,
            { type: "GET_SELECTED_TEXT" },
            async (response) => {
                if (chrome.runtime.lastError) {
                    showError("Could not access page. Try refreshing the page.");
                    return;
                }
                
                if (!response || !response.text) {
                    showError("No text selected! Please select text on the page first.");
                    return;
                }
                
                inputText.value = response.text;
                await analyzeText(response.text, isErrorCheckbox.checked);
            }
        );
    } catch (error) {
        showError("Error: " + error.message);
    }
});

// Main analysis function
async function analyzeText(text, isError) {
    showLoader();
    
    try {
        const response = await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(
                {
                    type: "ANALYZE_TEXT",
                    text: text,
                    isError: isError
                },
                (response) => {
                    if (chrome.runtime.lastError) {
                        reject(new Error(chrome.runtime.lastError.message));
                    } else {
                        resolve(response);
                    }
                }
            );
        });
        
        if (response.success) {
            displayResult(response.data.output);
        } else {
            showError(response.error || "Unknown error occurred");
        }
        
    } catch (error) {
        showError(error.message);
    }
}

// Display formatted result
function displayResult(output) {
    hideLoader();
    
    const formatted = output
        .replace(/📘 English Line:/g, '<div class="section-title english">📘 English Line</div>')
        .replace(/🗣 Hinglish Explanation:/g, '<div class="section-title hinglish">🗣 Hinglish Explanation</div>')
        .replace(/📚 Vocabulary Breakdown:/g, '<div class="section-title vocab">📚 Vocabulary Breakdown</div>')
        .replace(/🧠 Simple Meaning:/g, '<div class="section-title simple">🧠 Simple Meaning</div>')
        .replace(/💻 Developer Insight:/g, '<div class="section-title developer">💻 Developer Insight</div>')
        .replace(/💡 Code Example \/ Fix:/g, '<div class="section-title code">💡 Code Example / Fix</div>')
        .replace(/\n-{10,}/g, '<hr>')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g, '<br>');
    
    resultBox.innerHTML = `<div class="result-content">${formatted}</div>`;
    resultBox.style.display = "block";
}

// Show error message
function showError(message) {
    hideLoader();
    resultBox.innerHTML = `<div class="error-message">❌ ${message}</div>`;
    resultBox.style.display = "block";
}

// Show loader
function showLoader() {
    loader.style.display = "block";
    resultBox.style.display = "none";
    analyzeBtn.disabled = true;
    explainSelectedBtn.disabled = true;
}

// Hide loader
function hideLoader() {
    loader.style.display = "none";
    analyzeBtn.disabled = false;
    explainSelectedBtn.disabled = false;
}

// Enter key support in textarea (Ctrl+Enter to analyze)
inputText.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.ctrlKey) {
        event.preventDefault();
        analyzeBtn.click();
    }
});

console.log("✅ DevLingua AI popup ready!");