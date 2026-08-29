pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const container = document.querySelector("#canvasContainer");
const status = document.querySelector("#viewerStatus");
const documentId = new URLSearchParams(window.location.search).get("id");

function showError(message) {
  status.classList.add("is-error");
  status.innerHTML = `<p>${message}</p>`;
}

async function renderPage(pdf, pageNumber) {
  const page = await pdf.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  const availableWidth = Math.min(window.innerWidth - 32, 960);
  const scale = Math.max(0.7, Math.min(1.7, availableWidth / baseViewport.width));
  const viewport = page.getViewport({ scale });
  const outputScale = window.devicePixelRatio || 1;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = Math.floor(viewport.width * outputScale);
  canvas.height = Math.floor(viewport.height * outputScale);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;
  canvas.setAttribute("aria-label", `Página ${pageNumber}`);
  container.appendChild(canvas);

  await page.render({
    canvasContext: context,
    viewport,
    transform: outputScale === 1 ? null : [outputScale, 0, 0, outputScale, 0, 0],
  }).promise;
}

async function loadDocument() {
  if (!documentId) {
    showError("Documento não informado.");
    return;
  }

  try {
    const loadingTask = pdfjsLib.getDocument({
      url: `/api/stream-pdf?id=${encodeURIComponent(documentId)}`,
      withCredentials: true,
      disableAutoFetch: false,
      disableStream: false,
    });
    const pdf = await loadingTask.promise;

    status.hidden = true;
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      await renderPage(pdf, pageNumber);
    }
  } catch (error) {
    const message = error?.status === 401
      ? "Sua sessão expirou. Volte e entre novamente."
      : "Não foi possível abrir este documento.";
    showError(message);
  }
}

loadDocument();

