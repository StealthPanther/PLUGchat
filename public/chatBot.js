(async function () {
    const api_Url = "https://plugchat-ashy.vercel.app/api/chat"

    const scriptTag = document.currentScript || document.querySelector('script[data-owner-id]');
    const ownerId = scriptTag ? scriptTag.getAttribute("data-owner-id") : null;

    if (!ownerId) {
        console.log("PlugChat: owner id not found")
        return
    }

    const configApiUrl = "http://localhost:3000/api/widget/config?ownerId=" + ownerId;
    let widgetConfig = { botName: "AI Assistant", themeColor: "#18181b", requireEmail: false };
    try {
        const configReq = await fetch(configApiUrl);
        const data = await configReq.json();
        if (data) {
            widgetConfig.botName = data.botName || "AI Assistant";
            widgetConfig.themeColor = data.themeColor || "#18181b";
            widgetConfig.requireEmail = data.requireEmail || false;
        }
    } catch (e) {
        console.log("PlugChat Warning: Custom config failed to load.", e);
    }

    let emailCaptured = false;
    let customerEmail = "";

    // Phase 1: Initialize session state for Conversation Memory
    const sessionId = "sess_" + Math.random().toString(36).substring(2, 11);
    let sessionHistory = [];

    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes plugchat-slide-up {
            from { opacity: 0; transform: translateY(20px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes plugchat-fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .plugchat-typing-dots {
            display: inline-flex;
            gap: 4px;
            align-items: center;
            padding: 6px 4px;
        }
        .plugchat-typing-dots span {
            width: 6px;
            height: 6px;
            background-color: #8c8c8c;
            border-radius: 50%;
            animation: plugchat-bounce 1.4s infinite ease-in-out both;
        }
        .plugchat-typing-dots span:nth-child(1) { animation-delay: -0.32s; }
        .plugchat-typing-dots span:nth-child(2) { animation-delay: -0.16s; }
        @keyframes plugchat-bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }
        .plugchat-message {
            animation: plugchat-fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            max-width: 85%;
            padding: 12px 16px;
            border-radius: 18px;
            font-size: 14px;
            line-height: 1.5;
            margin-bottom: 12px;
            word-wrap: break-word;
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        .plugchat-window {
            position: fixed;
            bottom: 96px;
            right: 28px;
            width: 380px;
            height: 600px;
            max-height: calc(100vh - 120px);
            background: rgba(255, 255, 255, 0.85);
            backdrop-filter: blur(24px) saturate(1.5);
            -webkit-backdrop-filter: blur(24px) saturate(1.5);
            border: 1px solid rgba(255,255,255,0.6);
            border-radius: 24px;
            box-shadow: 0 30px 80px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05);
            display: none;
            flex-direction: column;
            overflow: hidden;
            z-index: 999999;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            transform-origin: bottom right;
        }
        .plugchat-window.open {
            display: flex;
            animation: plugchat-slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .plugchat-button {
            position: fixed;
            bottom: 28px;
            right: 28px;
            width: 64px;
            height: 64px;
            background: ${widgetConfig.themeColor};
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.15);
            z-index: 999999;
            transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease;
        }
        .plugchat-button:hover {
            transform: scale(1.05) translateY(-2px);
            box-shadow: 0 15px 40px rgba(0,0,0,0.3);
        }
        .plugchat-button svg {
            width: 28px; height: 28px; fill: currentColor;
            transition: transform 0.3s ease;
        }
        .plugchat-header {
            background: ${widgetConfig.themeColor};
            color: #fff;
            padding: 20px 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .plugchat-header-title {
            font-weight: 600;
            font-size: 16px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .plugchat-header-status {
            width: 8px; height: 8px; background: #22c55e; border-radius: 50%;
            box-shadow: 0 0 10px rgba(34, 197, 94, 0.6);
        }
        .plugchat-close {
            cursor: pointer; opacity: 0.7; transition: opacity 0.2s;
        }
        .plugchat-close:hover { opacity: 1; }
        
        .plugchat-messages-area {
            flex: 1;
            padding: 24px;
            overflow-y: auto;
            background: transparent;
            display: flex;
            flex-direction: column;
        }
        .plugchat-messages-area::-webkit-scrollbar { width: 6px; }
        .plugchat-messages-area::-webkit-scrollbar-track { background: transparent; }
        .plugchat-messages-area::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15); border-radius: 10px; }
        
        .plugchat-input-area {
            display: flex;
            border-top: 1px solid rgba(0,0,0,0.06);
            padding: 16px 20px;
            gap: 12px;
            background: rgba(255,255,255,0.6);
        }
        .plugchat-input {
            flex: 1;
            padding: 14px 20px;
            border: 1px solid rgba(0,0,0,0.1);
            border-radius: 100px;
            font-size: 14px;
            outline: none;
            background: rgba(255,255,255,0.9);
            transition: border-color 0.2s, box-shadow 0.2s;
        }
        .plugchat-input:focus {
            border-color: #000;
            box-shadow: 0 0 0 3px rgba(0,0,0,0.05);
        }
        .plugchat-send {
            width: 46px;
            height: 46px;
            border: none;
            background: ${widgetConfig.themeColor};
            color: #fff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: transform 0.2s, background 0.2s;
            flex-shrink: 0;
        }
        .plugchat-send:active { transform: scale(0.95); }
        .plugchat-send svg { width: 18px; height: 18px; fill: currentColor; transform: translateX(2px); }
    `;
    document.head.appendChild(style);

    const button = document.createElement("div")
    button.className = "plugchat-button";
    button.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2"/></svg>`;
    document.body.appendChild(button)

    const box = document.createElement("div")
    box.className = "plugchat-window";
    box.innerHTML = `
        <div class="plugchat-header">
            <div class="plugchat-header-title">
                <div class="plugchat-header-status"></div>
                ${widgetConfig.botName}
            </div>
            <div id="chat-close" class="plugchat-close">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 1l12 12M13 1L1 13"/></svg>
            </div>
        </div>
        <div id="chat-messages" class="plugchat-messages-area"></div>
        <div class="plugchat-input-area">
            <input id="chat-input" class="plugchat-input" type="text" placeholder="Ask a question..." autocomplete="off"/>
            <button id="chat-send" class="plugchat-send">
                <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
        </div>
    `
    document.body.appendChild(box)

    button.onclick = () => {
        if (box.classList.contains("open")) {
            box.classList.remove("open");
            button.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2"/></svg>`;
        } else {
            box.classList.add("open");
            button.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
            setTimeout(() => document.querySelector("#chat-input").focus(), 100);
        }
    }

    document.querySelector("#chat-close").onclick = () => {
        box.classList.remove("open");
        button.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2"/></svg>`;
    }

    const input = document.querySelector("#chat-input")
    const sendBtn = document.querySelector("#chat-send")
    const messageArea = document.querySelector("#chat-messages")

    // Add initial greeting
    setTimeout(() => {
        if (widgetConfig.requireEmail) {
            addMessage("Hi there! Please enter your email address to start chatting.", "ai")
        } else {
            addMessage("Hi there! How can I help you today?", "ai")
        }
    }, 500);

    function addMessage(text, from) {
        const bubble = document.createElement("div")
        bubble.className = "plugchat-message"

        // Format basic markdown (bold text)
        let formatted = text;
        if (formatted) {
            formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            // Format single asterisk lists to bullet points if they start with * 
            // Simplified handling for basic UI
        }

        bubble.innerHTML = formatted;
        Object.assign(bubble.style, {
            alignSelf: from === "user" ? "flex-end" : "flex-start",
            background: from === "user" ? widgetConfig.themeColor : "rgba(255, 255, 255, 0.9)",
            color: from === "user" ? "#fff" : "#111",
            borderTopRightRadius: from === "user" ? "4px" : "18px",
            borderTopLeftRadius: from === "user" ? "18px" : "4px",
            border: from === "user" ? "none" : "1px solid rgba(0,0,0,0.05)"
        })
        messageArea.appendChild(bubble)
        messageArea.scrollTop = messageArea.scrollHeight
        return bubble
    }

    function createTypingIndicator() {
        const bubble = document.createElement("div");
        bubble.className = "plugchat-message";
        Object.assign(bubble.style, {
            alignSelf: "flex-start",
            background: "rgba(255, 255, 255, 0.9)",
            borderTopLeftRadius: "4px",
            border: "1px solid rgba(0,0,0,0.05)",
            padding: "10px 16px"
        });
        bubble.innerHTML = `<div class="plugchat-typing-dots"><span></span><span></span><span></span></div>`;
        messageArea.appendChild(bubble);
        messageArea.scrollTop = messageArea.scrollHeight;
        return bubble;
    }

    sendBtn.onclick = async () => {
        const text = input.value.trim()
        if (!text) return

        addMessage(text, "user")
        input.value = ""

        if (widgetConfig.requireEmail && !emailCaptured) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailRegex.test(text)) {
                emailCaptured = true;
                customerEmail = text;
                setTimeout(() => {
                    addMessage("Thanks! Your chat is now active. How can I help you today?", "ai");
                }, 500);
            } else {
                setTimeout(() => {
                    addMessage("Please enter a valid email address.", "ai");
                }, 500);
            }
            return;
        }
        
        // Add user message to history
        sessionHistory.push({ role: "user", content: text });

        const typingIndicator = createTypingIndicator();

        try {
            const response = await fetch(api_Url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    ownerId, 
                    sessionId, 
                    message: text,
                    history: sessionHistory,
                    ...(customerEmail && { customerEmail })
                })
            })

            // Phase 2 implementation for streaming UI
            messageArea.removeChild(typingIndicator);

            // If the server returns a stream (Chunked)
            let isJson = false;
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                isJson = true;
            }

            if (!isJson && response.body) {
                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let accumulated = "";
                const aiBubble = addMessage("", "ai"); // Empty bubble to start

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value, { stream: true });
                    // Decode bytes into text chunk
                    accumulated += chunk;

                    // Basic Markdown rendering
                    const formatted = accumulated.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\n/g, '<br/>'); // handles literal newlines

                    aiBubble.innerHTML = formatted;
                    messageArea.scrollTop = messageArea.scrollHeight;
                }
                
                // Add completed AI response to history
                sessionHistory.push({ role: "ai", content: accumulated });
                
            } else {
                // Fallback for standard JSON (pre-streaming implementation)
                const data = await response.json()
                addMessage(data || "I received an empty response. Please try again.", "ai")
            }

        } catch (error) {
            console.log(error)
            try { messageArea.removeChild(typingIndicator); } catch (e) { }
            addMessage("Service temporarily unavailable. Please try again later.", "ai")
        }
    }

    // Also allow 'Enter' key to send
    input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            sendBtn.click();
        }
    });

})()