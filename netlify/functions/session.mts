import { hasValidSession } from "../lib/session.mts";

export default async function session(request: Request): Promise<Response> {
  if (request.method !== "GET") {
    return Response.json(
      { error: "Método não permitido." },
      { status: 405, headers: { Allow: "GET", "Cache-Control": "no-store" } },
    );
  }

  const sessionSecret = process.env.SESSION_SECRET;
  const authenticated = Boolean(sessionSecret && hasValidSession(request, sessionSecret));

  return Response.json(
    { authenticated },
    { status: authenticated ? 200 : 401, headers: { "Cache-Control": "no-store" } },
  );
}

export const config = {
  path: "/api/session",
};

