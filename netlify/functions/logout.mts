import { clearSessionCookie } from "../lib/session.mts";

export default async function logout(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Método não permitido." },
      { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } },
    );
  }

  const secure = new URL(request.url).protocol === "https:";

  return Response.json(
    { authenticated: false },
    {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": clearSessionCookie(secure),
      },
    },
  );
}

export const config = {
  path: "/api/logout",
};

