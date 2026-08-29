// worker.js (simplificado)
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pdf = await pdfjsLib.getDocument({
  url: 'https://biblioteca-uf.seudominio.workers.dev/api/termodinamica.pdf',
  httpHeaders: { 'X-Access-Key': 'CHAVE_DA_TURMA' }
}).promise;   
    // 1. Autenticação simples
    if (request.headers.get('X-Access-Key') !== env.CLASS_KEY) {
      return new Response('Unauthorized', { status: 401 });
    }

    // 2. Extrair a key do PDF
    const key = url.pathname.slice(1); // ex: "materiais/termodinamica.pdf"

    // 3. Suporte a Range (essencial p/ PDF.js)
    const range = request.headers.get('Range');
    const object = await env.PDFS.get(key, range ? { range: parseRange(range) } : undefined);

    if (!object) return new Response('Not found', { status: 404 });

    const headers = {
      'Content-Type': 'application/pdf',
      'Accept-Ranges': 'bytes',
      'Content-Length': object.size.toString(),
    };
    if (range) {
      headers['Content-Range'] = `bytes ${parseRange(range).offset}-${parseRange(range).offset + object.size - 1}/${object.size}`;
      return new Response(object.body, { status: 206, headers });
    }
    return new Response(object.body, { headers });
  }
};   