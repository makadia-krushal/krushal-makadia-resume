"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { attachment, attachmentProblem, contact, projectTypes, sendLimit } from "@/content/contact";
import "./ContactForm.css";
import { profile } from "@/content/profile";
import { PxButton } from "./PxButton";
import { SocialIcon } from "./SocialIcon";

/*
 * Contact page pieces that need the browser.
 *
 * ContactForm: the enquiry, written as a note the visitor finishes ("Hi
 * Krushal, my name is ___ and you can reach me at ___ ..."). Each blank is a
 * real labelled field; the project type is a row of pixel chips (checkboxes:
 * pick any number; they are sent in list order). Fields are checked when you
 * leave them and again on send; errors sit right under the line they belong
 * to and are announced.
 *
 * Files (optional): the paperclip and its words are the label of a real file
 * input, so a click (or Enter/Space on the focused input) opens the device's
 * own file picker: Explorer, Finder, or the phone's file and photo chooser.
 * One file, checked at once (kind and size, content/contact.ts); the chosen
 * file shows as a tag with its size, a "replace" (the picker again) and a ×
 * that removes it. A link can be shared as well, for anything bigger.
 *
 * Sending posts to /api/contact (app/api/contact/route.ts), which checks it
 * all again (and the file's real bytes) and emails it to Krushal through
 * Resend, with the file attached and the visitor's address as Reply-To. The
 * visitor's email app is never opened. While it uploads, the pixel bar fills
 * with the real progress. Only when the server answers ok is the note
 * replaced by the thank-you (with a "Delivered" postmark) and the envelope
 * buddy (MailFab) says "Sent!". Any failure keeps everything typed (and the
 * file) and says what happened, with the address to write to.
 *
 * Before sending: the fields are validated, a hidden honeypot and a minimum
 * fill time turn away simple bots, and this browser can send at most a few
 * messages in ten minutes (the server limits too).
 *
 * The same form is used on the Contact page and in the contact drawer
 * (ContactDrawer.tsx); field ids come from useId, so both can be on a page.
 *
 * CopyEmail: the address with a copy button. LocalTime: the time in Ahmedabad.
 */

type Field = "name" | "email" | "type" | "idea" | "file" | "files";
type TextField = Exclude<Field, "file">;
type Errors = Partial<Record<Field, string>>;
type Values = Record<TextField, string>;
type Status = "idle" | "sending" | "sent";
type ErrorKey = keyof typeof contact.form.errors;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_IDEA = 3000;
const ORDER: Field[] = ["name", "email", "type", "idea", "file", "files"];
const MAX_LINK = 500;
const EMPTY: Values = { name: "", email: "", type: "", idea: "", files: "" };

/**
 * The optional link to files: blank, or a web address. "drive.google.com/…"
 * without https:// is accepted (https:// is added). Returns the address to
 * send, "" for none, or null if it isn't a usable link.
 */
function fileLink(raw: string): string | null {
  const s = raw.trim();
  if (!s) return "";
  if (s.length > MAX_LINK) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : `https://${s}`);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || !url.hostname.includes(".")) return null;
    return url.href;
  } catch {
    return null;
  }
}
/** The chosen project types are kept as one string, in list order. */
const TYPE_SEP = ", ";
const typeList = (s: string) => (s ? s.split(TYPE_SEP) : []);
const BAR = 12; // cells in the sending bar
const MIN_FILL_MS = 2000; // faster than a person can fill it in
const TIMEOUT_MS = 60_000; // an upload on a slow connection takes a while

const fmtSize = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

/** "a-very-long-file-name.pdf" → "a-very-lo…name.pdf": the end (and extension) stays readable. */
function shortName(name: string, max = 34) {
  if (name.length <= max) return name;
  const keep = max - 1;
  return `${name.slice(0, Math.ceil(keep * 0.55))}…${name.slice(-Math.floor(keep * 0.45))}`;
}

/** Sends left in this browser's window (localStorage; a courtesy limit, not security). */
const SENT_KEY = "cf-sent";
function recentSends(): number[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]");
    const since = Date.now() - sendLimit.windowMs;
    return Array.isArray(list) ? list.filter((t): t is number => typeof t === "number" && t > since) : [];
  } catch {
    return [];
  }
}
function noteSend() {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify([...recentSends(), Date.now()]));
  } catch {
    /* storage blocked (private mode): no local limit, the server still limits */
  }
}

function check(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Tell me your name.";
  if (!EMAIL.test(v.email.trim())) e.email = "That email doesn’t look right.";
  if (!v.type) e.type = "Pick at least one.";
  if (v.idea.trim().length < 10) e.idea = "A few more words, please.";
  if (fileLink(v.files) === null) e.files = "That doesn’t look like a link. Paste the full address.";
  return e;
}

type Reply = { status: number; data: { ok?: boolean; error?: string; fields?: Errors } };

/** Posts the form with upload progress (fetch can't report it yet). */
function post(body: FormData, onProgress: (p: number) => void): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/contact");
    xhr.timeout = TIMEOUT_MS;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      let data: Reply["data"] = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* a proxy or the host answered with something other than JSON */
      }
      resolve({ status: xhr.status, data });
    };
    xhr.onerror = () => reject(new Error("network"));
    xhr.ontimeout = () => reject(new Error("timeout"));
    xhr.send(body);
  });
}

export function ContactForm() {
  const f = contact.form;
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [v, setV] = useState<Values>(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [leaving, setLeaving] = useState(false); // the file tag is animating out
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState<ErrorKey | null>(null);
  const [sent, setSent] = useState<{ name: string; email: string; time: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  const set = (k: TextField, val: string) => {
    const next = { ...v, [k]: val };
    setV(next);
    // Once a field has been left, keep its message live while it is fixed.
    if (touched[k]) setErrors((e) => ({ ...e, [k]: check(next)[k] }));
  };
  /** Adds or removes a project type; its error updates at once. */
  const toggleType = (t: string) => {
    const picked = new Set(typeList(v.type));
    if (picked.has(t)) picked.delete(t);
    else picked.add(t);
    const next = { ...v, type: projectTypes.filter((p) => picked.has(p)).join(TYPE_SEP) };
    setV(next);
    setTouched((x) => ({ ...x, type: true }));
    setErrors((x) => ({ ...x, type: check(next).type }));
  };
  const leave = (k: TextField) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((e) => ({ ...e, [k]: check(v)[k] }));
  };

  /** A file was chosen in the picker (a new one, or a replacement). */
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0] ?? null;
    e.target.value = ""; // so choosing the same file again still fires
    if (!chosen) return; // the picker was cancelled: keep what was there
    const problem = attachmentProblem(chosen);
    setErrors((x) => ({ ...x, file: problem ?? undefined }));
    if (problem) return; // keep the earlier file, if any
    setLeaving(false);
    setFile(chosen);
  };
  /** The ×: the tag steps out, then focus goes back to the picker. */
  const removeFile = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setErrors((x) => ({ ...x, file: undefined }));
    if (reduced) {
      setFile(null);
      fileRef.current?.focus();
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      setFile(null);
      setLeaving(false);
      fileRef.current?.focus();
    }, 260);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const found: Errors = { ...check(v), ...(errors.file ? { file: errors.file } : {}) };
    setErrors(found);
    setTouched({ name: true, email: true, type: true, idea: true, files: true });
    if (Object.keys(found).length) {
      // Take the visitor to the first line that needs a look.
      const first = ORDER.find((k) => found[k]);
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    setNotice(null);
    // Bots fill the hidden field or submit instantly; neither is sent.
    const trap = formRef.current?.querySelector<HTMLInputElement>('input[name="website"]')?.value ?? "";
    if (trap) {
      setNotice("send_failed");
      return;
    }
    const elapsed = Date.now() - openedAt.current;
    if (elapsed < MIN_FILL_MS) {
      setNotice("too_fast");
      return;
    }
    if (recentSends().length >= sendLimit.perWindow) {
      setNotice("rate_limited");
      return;
    }

    const clean: Values = { name: v.name.trim(), email: v.email.trim(), type: v.type, idea: v.idea.trim(), files: fileLink(v.files) ?? "" };
    const body = new FormData();
    body.set("name", clean.name);
    body.set("email", clean.email);
    body.set("type", clean.type);
    body.set("idea", clean.idea);
    if (clean.files) body.set("files", clean.files);
    body.set("website", trap);
    body.set("elapsed", String(elapsed));
    if (file) body.set("file", file, file.name);

    setStatus("sending");
    setProgress(0);
    try {
      const { status: code, data } = await post(body, setProgress);
      if (code >= 200 && code < 300 && data.ok) {
        setProgress(1);
        noteSend();
        const time = new Intl.DateTimeFormat("en-US", IST_CLOCK).format(new Date());
        setSent({ name: clean.name, email: clean.email, time });
        setFile(null);
        setStatus("sent");
        window.dispatchEvent(new CustomEvent("mailfab:say", { detail: "Sent!" }));
        return;
      }
      setStatus("idle");
      if (data.error === "invalid" && data.fields) {
        setErrors(data.fields);
        const first = ORDER.find((k) => data.fields?.[k]);
        if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
        return;
      }
      // 413 can also come from the host itself (with no JSON body).
      const key: ErrorKey =
        code === 413 ? "too_large" : data.error && data.error in f.errors ? (data.error as ErrorKey) : "send_failed";
      if (key === "send_failed") console.warn(`[contact] The server refused the message (${code}).`);
      setNotice(key);
    } catch (err) {
      console.warn("[contact] Could not reach the server", err instanceof Error ? err.message : err);
      setStatus("idle");
      setNotice("network");
    }
  };

  const reset = () => {
    setV(EMPTY);
    setFile(null);
    setErrors({});
    setTouched({});
    setSent(null);
    setNotice(null);
    setStatus("idle");
    openedAt.current = Date.now();
  };

  if (status === "sent" && sent) {
    return (
      <div className="cf cf--done" role="status">
        <p className="cf__stamp" aria-hidden="true">
          <SocialIcon name="mail" className="cf__stamp-i" />
          <span>
            {f.done.stamp}
            <small>{sent.time} IST</small>
          </span>
        </p>
        <h2 ref={doneRef} tabIndex={-1} className="display cf__done">
          {f.done.title}
        </h2>
        <p className="cf__done-body">{f.done.body(sent.name, sent.email)}</p>
        <PxButton icon="arrow-left" onClick={reset}>
          {f.done.again}
        </PxButton>
      </div>
    );
  }

  const err = (k: Field) =>
    errors[k] ? (
      <span id={id(`${k}-err`)} className="cf__err" role="alert">
        {errors[k]}
      </span>
    ) : null;
  const a11y = (k: Field) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? id(`${k}-err`) : undefined,
  });
  const sending = status === "sending";
  const lit = Math.round(progress * BAR);

  return (
    <form ref={formRef} className={`cf${sending ? " is-sending" : ""}`} onSubmit={submit} noValidate aria-busy={sending}>
      <p className="cf__hello hand">{f.hello}</p>

      <p className="cf__line">
        <label htmlFor={id("name")}>{f.name.before}</label>{" "}
        <span className={`cf__blank${v.name ? " is-filled" : ""}${errors.name ? " is-bad" : ""}`}>
          <input
            id={id("name")}
            data-field="name"
            name="name"
            autoComplete="name"
            maxLength={80}
            placeholder={f.name.placeholder}
            value={v.name}
            onChange={(e) => set("name", e.target.value)}
            onBlur={() => leave("name")}
            {...a11y("name")}
          />
        </span>
        <span className="cf__comma">,</span> <label htmlFor={id("email")}>{f.email.before}</label>{" "}
        <span className={`cf__blank${v.email ? " is-filled" : ""}${errors.email ? " is-bad" : ""}`}>
          <input
            id={id("email")}
            data-field="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={160}
            placeholder={f.email.placeholder}
            value={v.email}
            onChange={(e) => set("email", e.target.value)}
            onBlur={() => leave("email")}
            {...a11y("email")}
          />
        </span>
        .
      </p>
      <p className="cf__errs">
        {err("name")}
        {err("email")}
      </p>

      <fieldset className="cf__line cf__types" {...a11y("type")}>
        <legend>{f.type.before}</legend>
        <div className="cf__chips">
          {projectTypes.map((t, i) => {
            const on = typeList(v.type).includes(t);
            return (
              <label key={t} className={`cf__chip${on ? " is-on" : ""}`}>
                <input
                  type="checkbox"
                  name="type"
                  value={t}
                  checked={on}
                  data-field={i === 0 ? "type" : undefined}
                  onChange={() => toggleType(t)}
                />
                <span>{t}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <p className="cf__errs">{err("type")}</p>

      <div className="cf__line cf__idealine">
        <label htmlFor={id("idea")}>{f.idea.before}</label>
        <span className={`cf__blank cf__blank--area${v.idea ? " is-filled" : ""}${errors.idea ? " is-bad" : ""}`}>
          <textarea
            id={id("idea")}
            data-field="idea"
            name="idea"
            rows={4}
            maxLength={MAX_IDEA}
            placeholder={f.idea.placeholder}
            value={v.idea}
            onChange={(e) => set("idea", e.target.value)}
            onBlur={() => leave("idea")}
            {...a11y("idea")}
          />
        </span>
        <span className="cf__count" aria-hidden="true">
          {v.idea.length} / {MAX_IDEA}
        </span>
      </div>
      <p className="cf__errs">{err("idea")}</p>

      <div className="cf__line cf__filesline">
        <p className="cf__files-q" id={id("files-q")}>
          {f.files.before} <span className="cf__opt">{f.files.optional}</span>
        </p>

        {/* One file. The paperclip and its words are the input's label, so a
            click opens the device's file picker; the input itself stays in
            the tab order (unseen), so the keyboard opens it too. */}
        <div className={`cf__file${file ? " has-file" : ""}${errors.file ? " is-bad" : ""}`}>
          <input
            ref={fileRef}
            id={id("file")}
            data-field="file"
            className="cf__file-input"
            type="file"
            name="file"
            accept={attachment.accept}
            onChange={pick}
            disabled={sending}
            aria-describedby={errors.file ? `${id("file-err")} ${id("file-hint")}` : id("file-hint")}
            aria-invalid={errors.file ? true : undefined}
          />
          {file ? (
            <>
              <span className={`cf__tag${leaving ? " is-leaving" : ""}`}>
                <SocialIcon name="attach" className="cf__tag-i" />
                <span className="cf__tag-name" title={file.name}>
                  {shortName(file.name)}
                </span>
                <span className="cf__tag-size">{fmtSize(file.size)}</span>
                <button
                  type="button"
                  className="cf__tag-x"
                  onClick={removeFile}
                  disabled={sending}
                  aria-label={`${f.files.remove}: ${file.name}`}
                >
                  <svg className="cf__tag-xi" viewBox="0 0 7 7" aria-hidden="true" shapeRendering="crispEdges">
                    <path d="M0 0h1v1h-1zM1 1h1v1h-1zM2 2h1v1h-1zM3 3h1v1h-1zM4 4h1v1h-1zM5 5h1v1h-1zM6 6h1v1h-1zM6 0h1v1h-1zM5 1h1v1h-1zM4 2h1v1h-1zM2 4h1v1h-1zM1 5h1v1h-1zM0 6h1v1h-1z" fill="currentColor" />
                  </svg>
                </button>
              </span>
              <label htmlFor={id("file")} className="cf__replace">
                {f.files.replace}
              </label>
            </>
          ) : (
            <label htmlFor={id("file")} className="cf__attach">
              <SocialIcon name="attach" className="cf__attach-i" />
              <span className="cf__attach-t">{f.files.attach}</span>
            </label>
          )}
          <span id={id("file-hint")} className="cf__file-hint">
            {f.files.hint}
          </span>
        </div>
        <p className="cf__errs">{err("file")}</p>

        {/* Or a link, for anything bigger (or a Figma file). */}
        <div className="cf__or">
          <label htmlFor={id("files")} className="cf__or-l">
            {f.files.or}
          </label>
          <span className={`cf__blank cf__blank--link${v.files ? " is-filled" : ""}${errors.files ? " is-bad" : ""}`}>
            <input
              id={id("files")}
              data-field="files"
              name="files"
              type="url"
              inputMode="url"
              autoComplete="url"
              maxLength={MAX_LINK}
              placeholder={f.files.placeholder}
              value={v.files}
              onChange={(e) => set("files", e.target.value)}
              onBlur={() => leave("files")}
              {...a11y("files")}
            />
          </span>
        </div>
      </div>
      <p className="cf__errs">{err("files")}</p>

      {/* For bots only: people never see or fill this. */}
      <div className="cf__hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="cf__send">
        <PxButton className="pxb--lg" icon="arrow-right" type="submit" disabled={sending}>
          {f.send}
        </PxButton>
        {sending ? (
          <p className="cf__progress" role="status">
            <span className="cf__bar" aria-hidden="true">
              {Array.from({ length: BAR }, (_, i) => (
                <i key={i} className={i < lit ? "is-lit" : undefined} style={{ animationDelay: `${i * 70}ms` }} />
              ))}
            </span>
            <span className="cf__progress-t">
              {f.sending}
              {file ? ` · ${Math.round(progress * 100)}%` : "…"}
            </span>
          </p>
        ) : (
          <p className="cf__privacy">{f.privacy}</p>
        )}
      </div>
      <p className="cf__notice" role="alert">
        {notice && (
          <>
            {f.errors[notice]}{" "}
            {notice !== "too_fast" && (
              <a href={`mailto:${profile.email}`} className="cf__notice-link">
                {profile.email}
              </a>
            )}
          </>
        )}
      </p>
    </form>
  );
}

/** The email address, with a button that copies it and says so. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the link beside it still works */
    }
  };
  return (
    <div className="ce">
      <a className="ce__mail" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <button type="button" className={`ce__copy${copied ? " is-done" : ""}`} onClick={copy}>
        <span aria-live="polite">{copied ? "copied" : "copy"}</span>
      </button>
    </div>
  );
}

/** Krushal's clock (India), 12-hour with AM/PM, e.g. "8:29 PM". */
const IST_CLOCK: Intl.DateTimeFormatOptions = { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true };

/** The time where Krushal is, updated each minute (blank until it is known, so the server and browser agree). */
export function LocalTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", IST_CLOCK);
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span className="lt-now">{t ? `${t} there now` : " "}</span>;
}
