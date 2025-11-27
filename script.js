
const WEBHOOK_URL = 'https://n8n.srv890310.hstgr.cloud/webhook/gemeo-leticia'; 

// Elementos da tela
const chatArea = document.getElementById('chatArea');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');

// Event Listeners (Ouvintes de Ação)
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Função principal de envio
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return; // Se estiver vazio, não faz nada

    // 1. Adiciona mensagem do usuário na tela
    addMessage(text, 'user');
    userInput.value = '';
    
    // 2. Bloqueia input e mostra "digitando"
    setInputState(false);

    try {
        // 3. Envia para o n8n
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();
        
        // 4. Tratamento da resposta do n8n
        // Tenta encontrar onde o texto está escondido no JSON
        let botText = "Não entendi a resposta do servidor.";
        
        if (data.output) botText = data.output;
        else if (data.text) botText = data.text;
        else if (data.message) botText = data.message;
        else if (typeof data === 'string') botText = data;
        else botText = JSON.stringify(data); // Último recurso

        addMessage(botText, 'bot');

    } catch (error) {
        console.error("Erro:", error);
        addMessage("⚠️ Ops! Erro de conexão com o n8n.", 'bot');
    }

    // 5. Libera input
    setInputState(true);
}

// Função para criar o balãozinho na tela
function addMessage(text, sender) {
    const div = document.createElement('div');
    div.classList.add('message', sender);
    
    // Converte quebras de linha para HTML e cria links clicáveis simples
    let formattedText = text
        .replace(/\n/g, '<br>')
        .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color:white;text-decoration:underline;">$1</a>');
    
    div.innerHTML = formattedText;
    chatArea.appendChild(div);
    
    // Rola para baixo automaticamente
    chatArea.scrollTop = chatArea.scrollHeight;
}

// Função para controlar o estado (Digitando/Ativado)
function setInputState(enabled) {
    userInput.disabled = !enabled;
    sendBtn.disabled = !enabled;
    typingIndicator.style.display = enabled ? 'none' : 'block';
    
    if(enabled) {
        setTimeout(() => userInput.focus(), 100);
    }
}