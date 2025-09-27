document.addEventListener('DOMContentLoaded', () => {
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const mixButton = document.getElementById('mix-button');

    let isMixMode = false;
    let recognition;
    let synth = window.speechSynthesis;

    // Initialize SpeechRecognition
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN'; // Indian English

        recognition.onstart = () => {
            mixButton.textContent = '🎙 MIX (Listening...)';
            mixButton.classList.add('listening');
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            handleSendMessage();
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            mixButton.textContent = '🎙 MIX';
            mixButton.classList.remove('listening');
            appendMessage('ai', "Sorry, I couldn't catch that. Please try again!");
        };

        recognition.onend = () => {
            mixButton.textContent = '🎙 MIX';
            mixButton.classList.remove('listening');
        };
    } else {
        console.warn('Speech Recognition API not supported in this browser.');
        mixButton.disabled = true;
        mixButton.textContent = 'MIX (Not Supported)';
    }

    // Function to speak text
    const speakText = (text) => {
        if (synth.speaking) {
            synth.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-IN'; // Indian English accent

        // Try to find an Indian English voice
        const voices = synth.getVoices();
        const indianVoice = voices.find(voice => voice.lang === 'en-IN' || voice.name.includes('Indian'));
        if (indianVoice) {
            utterance.voice = indianVoice;
        } else {
            console.warn('Indian English voice not found, falling back to default.');
        }

        synth.speak(utterance);
    };

    const appendMessage = (type, text) => {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('chat-bubble', type);
        messageDiv.textContent = text;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        if (type === 'ai' && isMixMode) {
            speakText(text);
        }
    };

    const handleSendMessage = async () => {
        const message = userInput.value.trim();
        if (message) {
            appendMessage('user', message);
            userInput.value = '';

            try {
                // NOTE: Adjust the URL if your backend is deployed elsewhere
                const response = await fetch('http://localhost:3001/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ message: message }),
                });
                const data = await response.json();
                appendMessage('ai', data.reply);
            } catch (error) {
                console.error('Error sending message:', error);
                appendMessage('ai', "Oops! Something went wrong. Please try again.");
            }
        }
    };

    sendButton.addEventListener('click', handleSendMessage);

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });

    mixButton.addEventListener('click', () => {
        isMixMode = !isMixMode;
        if (isMixMode) {
            mixButton.textContent = '🎙 MIX (Ready)';
            mixButton.classList.add('active-mix-mode');
            if (recognition) {
                recognition.start();
            }
        } else {
            mixButton.textContent = '🎙 MIX';
            mixButton.classList.remove('active-mix-mode');
            if (recognition) {
                recognition.stop();
            }
            if (synth.speaking) {
                synth.cancel();
            }
        }
        appendMessage('ai', `MIX Mode is now ${isMixMode ? 'ON' : 'OFF'}.`);
    });

    // Initial message
    appendMessage('ai', "Hello! How can I help you today?");
});

