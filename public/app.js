
let chats = [];
let currentChat = null;

function newChat() {
  currentChat = {
    id: Date.now(),
    title: "New Chat",
    messages: []
  };

  chats.unshift(currentChat);
  renderHistory();
  renderMessages();

  document.getElementById("welcome").style.display = "block";
  document.getElementById("messageInput").value = "";
  document.getElementById("messageInput").focus();

  closeSidebarOnMobile();
}

function renderHistory() {
  const history = document.getElementById("chatHistory");
  history.innerHTML = "";

  chats.forEach(chat => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.textContent = chat.title;
    item.onclick = () => openChat(chat.id);
    history.appendChild(item);
  });
}

function openChat(id) {
  currentChat = chats.find(chat => chat.id === id);
  renderMessages();

  document.getElementById("welcome").style.display =
    currentChat.messages.length ? "none" : "block";

  closeSidebarOnMobile();
}

function renderMessages() {
  const messages = document.getElementById("messages");
  messages.innerHTML = "";

  if (!currentChat) return;

  currentChat.messages.forEach(message => {
    const wrapper = document.createElement("div");
    wrapper.className = "message " + message.role;

    if (message.role === "assistant") {
      const icon = document.createElement("div");
      icon.className = "message-icon";
      icon.textContent = "🌍";
      wrapper.appendChild(icon);
    }

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = message.text;

    wrapper.appendChild(content);
    messages.appendChild(wrapper);
  });

  messages.scrollTop = messages.scrollHeight;
}

function addMessage(role, text) {
  if (!currentChat) newChat();

  currentChat.messages.push({ role, text });

  if (currentChat.messages.length === 1 && role === "user") {
    currentChat.title = text.slice(0, 35);
    renderHistory();
  }

  renderMessages();
}

async function sendMessage() {
  const input = document.getElementById("messageInput");
  const text = input.value.trim();

  if (!text) return;

  if (!currentChat) newChat();

  input.value = "";
  document.getElementById("welcome").style.display = "none";

  addMessage("user", text);

  const sendBtn = document.getElementById("sendBtn");
  sendBtn.disabled = true;
  sendBtn.textContent = "…";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text,
        language: document.getElementById("language").value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI service is unavailable.");
    }

    addMessage("assistant", data.reply || "No response received.");

  } catch (error) {
    addMessage(
      "assistant",
      "EARTH AI is not connected yet. Please check the backend setup. (" +
      error.message + ")"
    );
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "↑";
    input.focus();
  }
}

function handleEnter(event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

function usePrompt(prompt) {
  document.getElementById("messageInput").value = prompt;
  sendMessage();
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
}

function closeSidebarOnMobile() {
  if (window.innerWidth <= 700) {
    document.getElementById("sidebar").classList.remove("open");
  }
}

function toggleTheme() {
  document.body.classList.toggle("light");

  localStorage.setItem(
    "earth-ai-theme",
    document.body.classList.contains("light") ? "light" : "dark"
  );
}

function showModal(title, content) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalContent").textContent = content;
  document.getElementById("modal").classList.add("show");
}

function closeModal() {
  document.getElementById("modal").classList.remove("show");
}

function showMemory() {
  showModal(
    "EARTH AI Memory",
    "Memory settings will be connected to the database in a future step."
  );
}

function showSettings() {
  showModal(
    "Settings",
    "EARTH AI Settings\n\nTheme: Use the top-right button.\nLanguage: Select your language in the message box."
  );
}

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("earth-ai-theme") === "light") {
    document.body.classList.add("light");
  }

  newChat();
});
