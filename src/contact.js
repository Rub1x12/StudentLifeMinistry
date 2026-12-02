/**
 * POST /api/contact
 * Emails contact-form submissions using Resend (https://resend.com).
 *
 * Settings (Cloudflare → Workers & Pages → studentlifeministry → Settings → Variables and Secrets):
 *   RESEND_API_KEY  (secret)  your Resend API key
 * Set in wrangler.jsonc "vars":
 *   CONTACT_TO      e.g. "bob@studentlifeministry.org"
 *   CONTACT_FROM    e.g. "Student Life Ministry <website@studentlifeministry.org>"
 *                   (the domain must be verified in Resend)
 */

// Used when CONTACT_TO / CONTACT_FROM aren't set (e.g. on a Pages project, which ignores wrangler.jsonc).
const DEFAULT_TO = "bob@studentlifeministry.org";
const DEFAULT_FROM = "Student Life Ministry <website@studentlifeministry.org>";

const MAX = { first_name: 100, last_name: 100, email: 200, school: 200, interest: 100, message: 5000, source: 20 };

function clean(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function respond(request, status, body) {
  const wantsJson = (request.headers.get("Accept") || "").includes("application/json");
  if (wantsJson) {
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  }
  // No-JS fallback: send people back to the page with a simple flag.
  const back = body.ok ? "/?sent=1#contact" : "/?sent=0#contact";
  return Response.redirect(new URL(back, request.url).toString(), 303);
}

export async function handleContact(request, env) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, { ok: false, error: "Invalid form." });
  }

  // Honeypot: bots fill hidden fields. Pretend success.
  if (clean(form.get("company_website"), 200)) return respond(request, 200, { ok: true });

  const data = {};
  for (const [key, max] of Object.entries(MAX)) data[key] = clean(form.get(key), max);

  if (!data.first_name || !data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return respond(request, 400, { ok: false, error: "Please include your name and a valid email." });
  }

  const to = env.CONTACT_TO || DEFAULT_TO;
  const from = env.CONTACT_FROM || DEFAULT_FROM;
  if (!env.RESEND_API_KEY) {
    console.error("Contact form is not configured: missing RESEND_API_KEY secret");
    return respond(request, 500, { ok: false, error: "Form not configured.", detail: "missing_RESEND_API_KEY" });
  }

  const name = `${data.first_name} ${data.last_name}`.trim();
  const rows = [
    ["Name", name],
    ["Email", data.email],
    ["School", data.school],
    ["Interested in", data.interest],
    ["Page", data.source],
  ].filter(([, v]) => v);

  const html =
    `<h2>New message from studentlifeministry.org</h2><table cellpadding="6">` +
    rows.map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${escapeHtml(v)}</td></tr>`).join("") +
    `</table><p style="white-space:pre-wrap">${escapeHtml(data.message || "(no message)")}</p>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${data.message || "(no message)"}`;

  const subject = data.interest ? `Website: ${data.interest} (${name})` : `Website message from ${name}`;

  let res;
  try {
    res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(",").map((s) => s.trim()),
      reply_to: data.email,
      subject,
      html,
      text,
    }),
  });
  } catch (err) {
    console.error("Could not reach Resend", err);
    return respond(request, 502, { ok: false, error: "Could not send.", detail: "resend_unreachable" });
  }

  if (!res.ok) {
    const body = await res.text();
    console.error("Resend error", res.status, body);
    // detail shows up in the browser's Network tab, which helps debugging without exposing anything sensitive.
    return respond(request, 502, { ok: false, error: "Could not send.", detail: `resend_${res.status}` });
  }
  return respond(request, 200, { ok: true });
}
