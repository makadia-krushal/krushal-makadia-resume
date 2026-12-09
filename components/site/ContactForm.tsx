"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { attachment, attachmentProblem, contact, projectTypes } from "@/content/contact";
import { profile } from "@/content/profile";
import { PxButton } from "./PxButton";
import { SocialIcon } from "./SocialIcon";

/*
 * Contact page pieces that need the browser.
 *
 * ContactForm: the enquiry, written as a note the visitor finishes ("Hi
 * Krushal, my name is ___ and you can reach me at ___ ..."). Each blank is a
 * real labelled field; the project type is a row of pixel chips (radio
 * buttons); a file can be attached (optional). Fields are checked when you
 * leave them and again on send; errors sit right under the line they belong
 * to and are announced.
 *
 * Sending posts multipart form data to /api/contact, which emails it from the
 * server (the visitor's email app is never opened). While it sends, a pixel
 * bar fills with the upload. Only when the server confirms the email went out
 * is the note replaced by the thank-you (with a "Delivered" postmark), and the
 * envelope buddy (MailFab) says "Sent!". Any failure keeps everything typed
 * and says what happened, with the address to write to directly.
 *
 * CopyEmail: the address with a copy button. LocalTime: the time in Ahmedabad.
 */

type Field = "name" | "email" | "type" | "idea" | "file";
type Errors = Partial<Record<Field, string>>;
type Values = Record<Exclude<Field, "file">, string>;
type Status = "idle" | "sending" | "sent";
type ErrorKey = keyof typeof contact.form.errors;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_IDEA = 3000;
const ORDER: Field[] = ["name", "email", "type", "idea", "file"];
const BAR = 12; // cells in the sending bar

function check(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Tell me your name.";
  if (!EMAIL.test(v.email.trim())) e.email = "That email doesn’t look right.";
  if (!v.type) e.type = "Pick what you have in mind.";
  if (v.idea.trim().length < 10) e.idea = "A few more words, please.";
  return e;
}

const fmtSize = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

/** "a-very-long-file-name.pdf" → "a-very-lo…name.pdf": the end (and extension) stays readable. */
function shortName(name: string, max = 34) {
  if (name.length <= max) return name;
  const keep = max - 1;
  return `${name.slice(0, Math.ceil(keep * 0.55))}…${name.slice(-Math.floor(keep * 0.45))}`;
}

type Reply = { status: number; data: { ok?: boolean; error?: string; fields?: Errors } };

/** Posts the form with upload progress (fetch can't report it yet). */
function post(body: FormData, onProgress: (p: number) => void): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/contact");
    xhr.timeout = 60_000;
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
  const [v, setV] = useState<Values>({ name: "", email: "", type: "", idea: "" });
  const [file, setFile] = useState<File | null>(null);
  const [leaving, setLeaving] = useState(false); // the file chip is animating out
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

  const set = (k: Exclude<Field, "file">, val: string) => {
    const next = { ...v, [k]: val };
    setV(next);
    // Once a field has been left, keep its message live while it is fixed.
    if (touched[k]) setErrors((e) => ({ ...e, [k]: check(next)[k] }));
  };
  const leave = (k: Exclude<Field, "file">) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((e) => ({ ...e, [k]: check(v)[k] }));
  };

  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0] ?? null;
    e.target.value = ""; // so choosing the same file again still fires
    if (!chosen) return;
    const problem = attachmentProblem(chosen);
    setErrors((x) => ({ ...x, file: problem ?? undefined }));
    if (problem) return;
    setLeaving(false);
    setFile(chosen);
  };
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
    setTouched({ name: true, email: true, type: true, idea: true });
    if (Object.keys(found).length) {
      // Take the visitor to the first line that needs a look.
      const first = ORDER.find((k) => found[k]);
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    const body = new FormData();
    body.set("name", v.name.trim());
    body.set("email", v.email.trim());
    body.set("type", v.type);
    body.set("idea", v.idea.trim());
    body.set("website", formRef.current?.querySelector<HTMLInputElement>('input[name="website"]')?.value ?? "");
    body.set("elapsed", String(Date.now() - openedAt.current));
    if (file) body.set("file", file, file.name);

    setStatus("sending");
    setProgress(0);
    setNotice(null);
    try {
      const { status: code, data } = await post(body, setProgress);
      if (code >= 200 && code < 300 && data.ok) {
        setProgress(1);
        const time = new Intl.DateTimeFormat("en-US", IST_CLOCK).format(new Date());
        setSent({ name: v.name.trim(), email: v.email.trim(), time });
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
      setNotice(key);
    } catch {
      setStatus("idle");
      setNotice("network");
    }
  };

  const reset = () => {
    setV({ name: "", email: "", type: "", idea: "" });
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
      <span id={`cf-${k}-err`} className="cf__err" role="alert">
        {errors[k]}
      </span>
    ) : null;
  const a11y = (k: Field) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `cf-${k}-err` : undefined,
  });
  const sending = status === "sending";
  const lit = Math.round(progress * BAR);

  return (
    <form ref={formRef} className={`cf${sending ? " is-sending" : ""}`} onSubmit={submit} noValidate aria-busy={sending}>
      <p className="cf__hello hand">{f.hello}</p>

      <p className="cf__line">
        <label htmlFor="cf-name">{f.name.before}</label>{" "}
        <span className={`cf__blank${v.name ? " is-filled" : ""}${errors.name ? " is-bad" : ""}`}>
          <input
            id="cf-name"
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
        <span className="cf__comma">,</span> <label htmlFor="cf-email">{f.email.before}</label>{" "}
        <span className={`cf__blank${v.email ? " is-filled" : ""}${errors.email ? " is-bad" : ""}`}>
          <input
            id="cf-email"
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
          {projectTypes.map((t, i) => (
            <label key={t} className={`cf__chip${v.type === t ? " is-on" : ""}`}>
              <input
                type="radio"
                name="type"
                value={t}
                checked={v.type === t}
                data-field={i === 0 ? "type" : undefined}
                onChange={() => {
                  set("type", t);
                  setTouched((x) => ({ ...x, type: true }));
                  setErrors((x) => ({ ...x, type: undefined }));
                }}
              />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="cf__errs">{err("type")}</p>

      <div className="cf__line cf__idealine">
        <label htmlFor="cf-idea">{f.idea.before}</label>
        <span className={`cf__blank cf__blank--area${v.idea ? " is-filled" : ""}${errors.idea ? " is-bad" : ""}`}>
          <textarea
            id="cf-idea"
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

      {/* Optional attachment: a paperclip line until a file is chosen, then the file as a tag. */}
      <div className={`cf__file${file ? " has-file" : ""}`}>
        <input
          ref={fileRef}
          id="cf-file"
          data-field="file"
          className="cf__file-input"
          type="file"
          name="file"
          accept={attachment.accept}
          onChange={pick}
          disabled={sending}
          aria-describedby={errors.file ? "cf-file-err cf-file-hint" : "cf-file-hint"}
          aria-invalid={errors.file ? true : undefined}
        />
        {file ? (
          <div className={`cf__tag${leaving ? " is-leaving" : ""}`}>
            <SocialIcon name="attach" className="cf__tag-i" />
            <span className="cf__tag-name" title={file.name}>
              {shortName(file.name)}
            </span>
            <span className="cf__tag-size">{fmtSize(file.size)}</span>
            <button type="button" className="cf__tag-x" onClick={removeFile} disabled={sending} aria-label={`${f.attach.remove}: ${file.name}`}>
              <SocialIcon name="close" className="cf__tag-xi" />
            </button>
          </div>
        ) : (
          <label htmlFor="cf-file" className="cf__attach">
            <SocialIcon name="attach" className="cf__attach-i" />
            <span className="cf__attach-t">{f.attach.label}</span>
          </label>
        )}
        <span id="cf-file-hint" className="cf__file-hint">
          {f.attach.hint}
        </span>
      </div>
      <p className="cf__errs">{err("file")}</p>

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
