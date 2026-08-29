import { hasValidSession } from "../lib/session.mts";

function jsonError(message: string, status: number): Response {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function documentUrls(): Record<string, string | undefined> {
  return {
    "livro-base": process.env.PDF_LIVRO_BASE_URL,
    "apostila-calculo": process.env.PDF_APOSTILA_CALCULO_URL,
    "fisica-experimental": process.env.PDF_FISICA_EXPERIMENTAL_URL,
  };
}

export default async function streamPdf(request: Request): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return jsonError("Método não permitido.", 405);
  }

  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret || !hasValidSession(request, sessionSecret)) {
    return jsonError("Sessão expirada. Entre novamente.", 401);
  }

  const documentId = new URL(request.url).searchParams.get("id") ?? "";
  const documentUrl = documentUrls()[documentId];
  if (!(documentId in documentUrls())) return jsonError("Documento não encontrado.", 404);
  if (!documentUrl) return jsonError("Este documento ainda não foi configurado.", 503);

  let upstreamUrl: URL;
  try {
    upstreamUrl = new URL(documentUrl);
  } catch {
    return jsonError("A origem deste documento é inválida.", 503);
  }

  if (!['https:', 'http:'].includes(upstreamUrl.protocol)) {
    return jsonError("A origem deste documento não é permitida.", 503);
  }

  const upstreamHeaders = new Headers();
  const range = request.headers.get("range");
  if (range) upstreamHeaders.set("Range", range);

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers: upstreamHeaders,
      redirect: "follow",
    });
  } catch {
    return jsonError("Não foi possível carregar o documento.", 502);
  }

  if (!upstream.ok && upstream.status !== 206) {
    return jsonError("Não foi possível carregar o documento.", 502);
  }

  const responseHeaders = new Headers({
    "Accept-Ranges": upstream.headers.get("accept-ranges") ?? "bytes",
    "Cache-Control": "private, no-store",
    "Content-Disposition": `inline; filename="${documentId}.pdf"`,
    "Content-Type": "application/pdf",
    "X-Content-Type-Options": "nosniff",
  });

  for (const header of ["content-length", "content-range", "etag", "last-modified"]) {
    const value = upstream.headers.get(header);
    if (value) responseHeaders.set(header, value);
  }

  return new Response(request.method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const config = {
  path: "/api/stream-pdf",
};

