const loginPanel = document.querySelector("#loginPanel");
const libraryPanel = document.querySelector("#libraryPanel");
const loginForm = document.querySelector("#loginForm");
const accessKeyInput = document.querySelector("#accessKey");
const loginButton = document.querySelector("#loginButton");
const loginMessage = document.querySelector("#loginMessage");
const toggleKeyButton = document.querySelector("#toggleKey");
const logoutButton = document.querySelector("#logoutButton");
const openDocumentButton = document.querySelector("#openDocument");
const documentSelect = document.querySelector("#documentSelect");
const documentViewer = document.querySelector("#documentViewer");
const readerEmpty = document.querySelector("#readerEmpty");

function showLibrary() {
  loginPanel.hidden = true;
  libraryPanel.hidden = false;
  loginMessage.textContent = "";
  accessKeyInput.value = "";
}

function showLogin(message = "") {
  libraryPanel.hidden = true;
  loginPanel.hidden = false;
  documentViewer.removeAttribute("src");
  loginMessage.textContent = message;
  window.setTimeout(() => accessKeyInput.focus(), 50);
}

function setLoading(loading) {
  loginButton.disabled = loading;
  accessKeyInput.disabled = loading;
  loginButton.querySelector("span").textContent = loading ? "Validando..." : "Entrar no acervo";
}

async function checkSession() {
  try {
    const response = await fetch("/api/session", { credentials: "same-origin" });
    if (response.ok) showLibrary();
    else showLogin();
  } catch {
    showLogin("Não foi possível verificar o acesso agora.");
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const accessKey = accessKeyInput.value.trim();

  if (!accessKey) {
    loginMessage.textContent = "Digite sua chave de acesso.";
    accessKeyInput.focus();
    return;
  }

  setLoading(true);
  loginMessage.textContent = "";

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessKey }),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      loginMessage.textContent = result.error || "Não foi possível entrar no acervo.";
      accessKeyInput.select();
      return;
    }

    showLibrary();
  } catch {
    loginMessage.textContent = "Falha de conexão. Tente novamente.";
  } finally {
    setLoading(false);
  }
});

toggleKeyButton.addEventListener("click", () => {
  const visible = accessKeyInput.type === "text";
  accessKeyInput.type = visible ? "password" : "text";
  toggleKeyButton.setAttribute("aria-pressed", String(!visible));
  toggleKeyButton.setAttribute("aria-label", visible ? "Mostrar chave" : "Ocultar chave");
  accessKeyInput.focus();
});

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  try {
    await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
  } finally {
    logoutButton.disabled = false;
    showLogin("Sessão encerrada com segurança.");
  }
});

openDocumentButton.addEventListener("click", () => {
  const documentId = documentSelect.value;
  readerEmpty.hidden = true;
  documentViewer.src = `/viewer.html?id=${encodeURIComponent(documentId)}`;
  documentViewer.focus();
});

checkSession();

