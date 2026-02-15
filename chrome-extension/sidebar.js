document.getElementById("explainBtn").addEventListener("click", () => {

    const text = document.getElementById("inputText").value;
    const loader = document.getElementById("loader");
    const resultBox = document.getElementById("result");

    if (!text.trim()) {
        resultBox.innerText = "Please enter text.";
        return;
    }

    loader.style.display = "block";
    resultBox.innerText = "";

    chrome.runtime.sendMessage(
        { type: "SEND_TO_API", text: text },
        (response) => {
            loader.style.display = "none";

            if (!response || response.error) {
                resultBox.innerText = "Error connecting to AI.";
                return;
            }

            const formatted = `
English Line
-----------------
${text}

Hinglish Explanation
-----------------
${response.output.hinglish || "N/A"}

Vocabulary Breakdown
-----------------
${response.output.vocabulary || "N/A"}

Simple Meaning
-----------------
${response.output.simple || "N/A"}

Developer Context
-----------------
${response.output.developer || "N/A"}
`;

            resultBox.innerText = formatted;
        }
    );

});
