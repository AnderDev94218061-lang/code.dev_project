export const config = {
  runtime: 'edge',
};

// Mapeamento dos arquivos no Supabase (URLs mantidas em segredo no servidor)
const BIBLIOTECA_PDFS = {
  "livro-base": "https://SEU_PROJETO.supabase.co/storage/v1/object/public/materiais/livro_principal.pdf",
  "apostila-calculo": "https://SEU_PROJETO.supabase.co/storage/v1/object/public/materiais/apostila_calculo.pdf",
  "fisica-experimental": "https://SEU_PROJETO.supabase.co/storage/v1/object/public/materiais/fisica_exp.pdf"
};

export default async function handler(req) {
  const url = new URL(req.url);
  const pdfId = url.searchParams.get("id");
  const authHeader = req.headers.get("authorization");

  // Senha definida nas variáveis da Vercel ou valor padrão para testes
  const SENHA_MESTRE = process.env.SENHA_TURMA || "UF2026_TURMA";

  if (authHeader !== `Bearer ${SENHA_MESTRE}`) {
    return new Response(JSON.stringify({ error: "Acesso negado: Chave incorreta." }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  const pdfUrl = BIBLIOTECA_PDFS[pdfId];
  if (!pdfUrl) {
    return new Response(JSON.stringify({ error: "Documento não encontrado." }), {
      status: 404,
      headers: { "Content-Type": "application/json" }
    });
  }

  // Suporte a Byte-Range Requests (Streaming essencial para PDF.js)
  const range = req.headers.get("range");
  const headers = {};
  if (range) {
    headers["Range"] = range;
  }

  const response = await fetch(pdfUrl, { headers });

  const responseHeaders = new Headers(response.headers);
  responseHeaders.set("Access-Control-Allow-Origin", "*");
  responseHeaders.set("Content-Type", "application/pdf");

  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}