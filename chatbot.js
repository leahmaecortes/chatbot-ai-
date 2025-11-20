// --- Configuration ---
const _config = {
   openAI_api: "https://alcuino-chatbot.azurewebsites.net/api/OpenAIProxy",
    openAI_model: "gpt-4o-mini",
    ai_instruction: "You are Pixel, a helpful everyday AI. Stay playful and practical while assisting with creative projects.",
    response_id: ""
};

// --- Conversation history ---
let chatHistory = [{ role: "system", content: _config.ai_instruction }];

// --- DOM elements ---
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const suggestionCards = document.querySelectorAll(".suggestions .card");

// --- Splash screen logic ---
document.addEventListener("DOMContentLoaded", () => {
    const getStartedBtn = document.querySelector(".get-started-btn");
    const splashScreen = document.getElementById("splash-screen");
    const mainContent = document.getElementById("main-content");

    getStartedBtn.addEventListener("click", () => {
        getStartedBtn.disabled = true;
        splashScreen.style.opacity = '0';
        setTimeout(() => {
            splashScreen.classList.add('hidden');
            mainContent.classList.remove('hidden');
            userInput.focus();
        }, 300);
    });
});

// --- Add message ---
function addMessage(role, htmlContent) {
    const msg = document.createElement("div");
    msg.classList.add("message", role === "user" ? "user" : "bot");
    msg.innerHTML = htmlContent;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msg;
}

// --- Markdown to HTML ---
function markdownToHtml(text) {
    if (!text) return "";
    let html = text.replace(/\n/g, '<br>')
                   .replace(/(\*\*|__)(.*?)\1/g, '<strong>$2</strong>')
                   .replace(/(\*|_)(.*?)\1/g, '<em>$2</em>');
    return html;
}

// --- Send OpenAI Request (from image) ---
async function sendOpenAIRequest(text) {
    let requestBody = {
        model: _config.openAI_model,
        input: text,
        instructions: _config.ai_instruction,
        previous_response_id: _config.response_id
    };

    if (_config.response_id.length === 0) {
        requestBody = {
            model: _config.openAI_model,
            input: text,
            instructions: _config.ai_instruction
        };
    }

    try {
        const response = await fetch(_config.openAI_api, {
            method: "POST",
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        console.log(data);
        let output = data.output[0].content[0].text;
        _config.response_id = data.id;

        return output;
    } catch (error) {
        console.error("Error calling OpenAI API:", error);
        throw error;
    }
}

// --- Send message ---
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    userInput.value = "";
    addMessage("user", text);

    // 👇 Replace old typing line with animated dots
    const typing = addMessage("bot", `
        <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `);

    userInput.disabled = true;
    sendBtn.disabled = true;

    try {
        const response = await sendOpenAIRequest(text);
        typing.innerHTML = markdownToHtml(response) || "<em>No response.</em>";
    } catch (err) {
        typing.innerHTML = `<div style="color:#ff9b9b;">Error: ${err.message}</div>`;
    } finally {
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}
// --- Event listeners ---
sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});
suggestionCards.forEach(card => {
    card.addEventListener("click", () => {
        userInput.value = card.textContent.trim();
        sendMessage();
    });
});

