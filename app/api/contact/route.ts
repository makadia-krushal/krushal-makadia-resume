import { NextResponse } from "next/server";
import { attachment, attachmentProblem, extOf, projectTypes } from "@/content/contact";
import { profile } from "@/content/profile";

/*
 * POST /api/contact: the Contact page's enquiry form.
 *
 * Takes multipart/form-data (the fields plus one optional file) and emails it
 * to Krushal through Resend's HTTP API (plain fetch, no extra package), with
 * the file attached and the visitor's address as Reply-To.
 *
 * Configuration, server-side only (Netlify → Site configuration → Environment
 * variables; locally in .env.local). Never put these in client code.
 *
 *   RESEND_API_KEY   required. Without it the route answers 503
 *                    "not_configured" and nothing is sent.
 *   CONTACT_TO       optional. Where enquiries go (defaults to profile.email).
 *   CONTACT_FROM     optional. A sender on a domain verified in Resend, e.g.
 *                    "Portfolio <hello@yourdomain.com>". Defaults to Resend's
 *                    test sender, which can only deliver to the address that
 *                    owns the Resend account.
 *
 * Safety:
 *  - Requests from other sites are refused (Origin must match the host).
 *  - The body is size-capped before it is read; fields are validated and
 *    trimmed; header-like values cannot contain line breaks.
 *  - The file must be PDF, JPG, PNG, DOCX or ZIP, at most 10 MB, and its first
 *    bytes must match its extension (a renamed .exe is refused).
 *  - Spam: a hidden "website" field catches form-filling bots, a form sent
 *    within 2 seconds of opening is refused, and one address is limited to
 *    3 sends a minute (best effort: per server instance).
 *  - Nothing is stored. Logs carry status codes only, never message content,
 *    file names or personal details.
 */

export const runtime = "nodejs";

const MAX_BODY = attachment.maxBytes + 64 * 1024; // the file plus the text fields
const LIMITS = { name: 80, email: 160, idea: 3000 };
const MIN_FILL_MS = 2000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort rate limit: 3 sends per minute per address, per instance.
const WINDOW = 60_000;
const MAX_HITS = 3;
const hits = new Map<string, number[]>();
function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return recent.length > MAX_HITS;
}

type Fields = { name: string; email: string; type: string; idea: string };

function validate(form: FormData): { ok: true; data: Fields } | { ok: false; errors: Record<string, string> } {
  const get = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v.trim() : "";
  };
  const data: Fields = { name: get("name"), email: get("email"), type: get("type"), idea: get("idea") };
  const errors: Record<string, string> = {};
  if (!data.name) errors.name = "Tell me your name.";
  else if (data.name.length > LIMITS.name) errors.name = "That name is a little long.";
  if (!EMAIL.test(data.email) || data.email.length > LIMITS.email) errors.email = "That email doesn’t look right.";
  if (!projectTypes.includes(data.type as (typeof projectTypes)[number])) errors.type = "Pick what you have in mind.";
  if (data.idea.length < 10) errors.idea = "A few more words, please.";
  else if (data.idea.length > LIMITS.idea) errors.idea = `Keep it under ${LIMITS.idea} characters.`;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

/** Does the file start the way its extension says it should? */
function bytesMatch(ext: string, b: Uint8Array) {
  const starts = (...sig: number[]) => sig.every((v, i) => b[i] === v);
  switch (ext) {
    case "pdf":
      return starts(0x25, 0x50, 0x44, 0x46); // %PDF
    case "png":
      return starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "jpg":
    case "jpeg":
      return starts(0xff, 0xd8, 0xff);
    case "zip":
      return starts(0x50, 0x4b, 0x03, 0x04) || starts(0x50, 0x4b, 0x05, 0x06); // PK.. (or an empty archive)
    case "docx": {
      // A .docx is a ZIP whose entries live under "word/".
      if (!starts(0x50, 0x4b, 0x03, 0x04)) return false;
      return Buffer.from(b.buffer, b.byteOffset, b.byteLength).includes("word/");
    }
    default:
      return false;
  }
}

/** A safe file name: no folders, no odd characters, a sensible length. */
function cleanName(name: string, ext: string) {
  const base = name
    .split(/[\\/]/)
    .pop()!
    .replace(/\.[^.]*$/, "")
    .replace(/[^\w .()-]+/g, "_")
    .trim()
    .slice(0, 80);
  return `${base || "attachment"}.${ext}`;
}

/** Strips line breaks so header-like fields cannot be split. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const fmtSize = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

export async function POST(req: Request) {
  // Only this site's own form.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
  }

  if (!req.headers.get("content-type")?.includes("multipart/form-data")) {
    return NextResponse.json({ error: "unsupported" }, { status: 415 });
  }
  const length = Number(req.headers.get("content-length") ?? "0");
  if (length > MAX_BODY) return NextResponse.json({ error: "too_large" }, { status: 413 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Bots fill the hidden field. Nothing is sent; they get a plain refusal.
  if (String(form.get("website") ?? "").trim()) return NextResponse.json({ error: "rejected" }, { status: 400 });

  // A person needs a moment to write; scripts post at once.
  const elapsed = Number(form.get("elapsed"));
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return NextResponse.json({ error: "too_fast" }, { status: 400 });

  const result = validate(form);
  const errors: Record<string, string> = result.ok ? {} : { ...result.errors };

  // The optional file.
  const file = form.get("file");
  let attach: { filename: string; content: string; size: number } | null = null;
  if (file instanceof File && file.size > 0) {
    const ext = extOf(file.name);
    const problem = attachmentProblem({ name: file.name, size: file.size, type: file.type });
    if (problem) {
      errors.file = problem;
    } else {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!bytesMatch(ext, bytes)) errors.file = "That file doesn’t look like a real PDF, JPG, PNG, DOCX or ZIP.";
      else attach = { filename: cleanName(file.name, ext), content: Buffer.from(bytes).toString("base64"), size: file.size };
    }
  } else if (file !== null && !(file instanceof File)) {
    errors.file = "That attachment couldn’t be read.";
  }

  if (!result.ok || Object.keys(errors).length) {
    return NextResponse.json({ error: "invalid", fields: errors }, { status: 422 });
  }
  const { name, email, type, idea } = result.data;

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[contact] RESEND_API_KEY is not set; message not sent");
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const fileLine = attach ? `Attachment: ${attach.filename} (${fmtSize(attach.size)})` : "Attachment: none";
  const text = [`Name: ${name}`, `Email: ${email}`, `Project type: ${type}`, fileLine, "", idea, "", "— Sent from the contact form on the portfolio. Reply to answer them directly."].join("\n");
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.55;color:#1C1B1A">
<p style="margin:0 0 16px;font-size:13px;color:#E33529;text-transform:uppercase;letter-spacing:.06em">New enquiry from the portfolio</p>
<table style="border-collapse:collapse;margin:0 0 20px">
<tr><td style="padding:2px 16px 2px 0;color:#77736c">Name</td><td>${esc(name)}</td></tr>
<tr><td style="padding:2px 16px 2px 0;color:#77736c">Email</td><td><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
<tr><td style="padding:2px 16px 2px 0;color:#77736c">Project type</td><td>${esc(type)}</td></tr>
<tr><td style="padding:2px 16px 2px 0;color:#77736c">Attachment</td><td>${attach ? `${esc(attach.filename)} (${fmtSize(attach.size)})` : "none"}</td></tr>
</table>
<p style="margin:0;white-space:pre-wrap">${esc(idea)}</p>
<p style="margin:24px 0 0;font-size:12px;color:#77736c">Reply to this email to answer ${esc(name)} directly.</p>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO || profile.email],
        reply_to: email,
        subject: oneLine(`New enquiry: ${type} · ${name}`).slice(0, 160),
        text,
        html,
        ...(attach ? { attachments: [{ filename: attach.filename, content: attach.content }] } : {}),
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      // Status only: the response can echo addresses.
      console.error(`[contact] Resend responded ${res.status}`);
      return NextResponse.json({ error: "send_failed" }, { status: 502 });
    }
  } catch (e) {
    console.error(`[contact] send error: ${e instanceof Error ? e.name : "unknown"}`);
    return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
