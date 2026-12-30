export async function onRequest({ request, env }) {
  const user = request.headers.get("X-User") || "";
  const key = request.headers.get("X-Key") || "";
  const ok = (env.USERS || "").split(",").some((p) => p.trim() === `${user}:${key}`);
  if (!user || !key || !ok) return new Response("Unauthorized", { status: 401 });

  const app = new URL(request.url).searchParams.get("app") || "tai-chinh";
  const id = new URL(request.url).searchParams.get("id");

  if (request.method === "GET") {
    const { results } = await env.APPS_DB.prepare("SELECT id, data, owner FROM records WHERE app=? ORDER BY created_at").bind(app).all();
    return Response.json(results.map((r) => ({ ...JSON.parse(r.data), id: r.id, owner: r.owner, mine: r.owner === user })));
  }
  if (request.method === "POST") {
    const newId = crypto.randomUUID();
    await env.APPS_DB.prepare("INSERT INTO records VALUES (?,?,?,?,?,?)")
      .bind(newId, app, JSON.stringify(await request.json()), user, Date.now(), Date.now())
      .run();
    return Response.json({ id: newId });
  }
  if (request.method === "PUT") {
    const res = await env.APPS_DB.prepare("UPDATE records SET data=?, updated_at=? WHERE id=? AND app=? AND owner=?")
      .bind(JSON.stringify(await request.json()), Date.now(), id, app, user)
      .run();
    return res.meta.changes ? Response.json({ ok: true }) : new Response("Forbidden", { status: 403 });
  }
  return new Response("Method not allowed", { status: 405 });
}
