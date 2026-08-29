import { accessKeyMatches, createSessionCookie, createSessionToken } from "../lib/session.mts";

function json(body: object, status = 200, headers: HeadersInit = {}): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

export default async function login(request: Request): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Método não permitido." }, 405, { Allow: "POST" });

  const accessKey = process.env.ACCESS_KEY ?? process.env.SENHA_TURMA;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!accessKey || !sessionSecret) {
    return json({ error: "O acesso ainda não foi configurado pelo administrador." }, 503);
  }

  let body: { accessKey?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Informe uma chave de acesso válida." }, 400);
  }

  if (typeof body.accessKey !== "string" || !body.accessKey.trim()) {
    return json({ error: "Informe sua chave de acesso." }, 400);
  }

  if (!accessKeyMatches(body.accessKey.trim(), accessKey)) {
    return json({ error: "Chave de acesso inválida." }, 401);
  }

  const token = createSessionToken(sessionSecret);
  const secure = new URL(request.url).protocol === "https:";

  return json(
    { authenticated: true },
    200,
    { "Set-Cookie": createSessionCookie(token, secure) },
  );
}

export const config = {
  path: "/api/login",
};

