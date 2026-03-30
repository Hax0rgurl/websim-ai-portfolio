export function initChat() {
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');

    let conversationHistory = [];
    
    const systemMessage = {
        role: "system",
        content: "You are an AI assistant built into a modern web developer's portfolio. The website features a beautiful 3D node network background. You help visitors by answering questions playfully and technically. Keep responses very concise and formatted nicely for mobile devices."
    };

    function addMessage(content, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);
        
        if (sender === 'ai' && content === 'loading') {
            msgDiv.classList.add('loading');
            msgDiv.innerHTML = `
                <div class="loading-dots">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>
            `;
            chatMessages.appendChild(msgDiv);
        } else {
            msgDiv.textContent = content;
            chatMessages.appendChild(msgDiv);
        }
        
        scrollToBottom();
        return msgDiv;
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function handleSend() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Disable inputs during request
        chatInput.disabled = true;
        chatSend.disabled = true;

        addMessage(text, 'user');
        chatInput.value = '';
        
        const newMessage = { role: "user", content: text };
        conversationHistory.push(newMessage);
        
        // Maintain a rolling history window of the last 10 messages
        if (conversationHistory.length > 10) {
            conversationHistory = conversationHistory.slice(-10);
        }

        const loadingDiv = addMessage('loading', 'ai');

        try {
            const completion = await websim.chat.completions.create({
                messages: [
                    systemMessage,
                    ...conversationHistory
                ]
            });

            chatMessages.removeChild(loadingDiv);

            const response = completion.content;
            addMessage(response, 'ai');
            conversationHistory.push({ role: "assistant", content: response });
            
        } catch (error) {
            console.error("Chat error:", error);
            chatMessages.removeChild(loadingDiv);
            addMessage("Systems are currently offline. Please try again later.", 'ai');
        } finally {
            // Re-enable inputs
            chatInput.disabled = false;
            chatSend.disabled = false;
            chatInput.focus();
        }
    }

    chatSend.addEventListener('click', handleSend);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });

    // Welcome message payload
    setTimeout(() => {
        const welcomeText = "Hello! I'm the built-in AI assistant. The developer is currently organizing some Git nodes. How can I help you today?";
        addMessage(welcomeText, 'ai');
        conversationHistory.push({ role: "assistant", content: welcomeText });
    }, 1200);
}