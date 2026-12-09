"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { contact, projectTypes, web3forms } from "@/content/contact";
import { profile } from "@/content/profile";
import { PxButton } from "./PxButton";
import { SocialIcon } from "./SocialIcon";

/*
 * Contact page pieces that need the browser.
 *
 * ContactForm: the enquiry, written as a note the visitor finishes ("Hi
 * Krushal, my name is ___ and you can reach me at ___ ..."). Each blank is a
 * real labelled field; the project type is a row of pixel chips (radio
 * buttons). Fields are checked when you leave them and again on send; errors
 * sit right under the line they belong to and are announced.
 *
 * Sending goes from the browser straight to Web3Forms (web3forms.com), which
 * emails the enquiry to Krushal with the visitor's address as Reply-To. The
 * visitor's email app is never opened. Web3Forms' free plan only accepts
 * submissions from browsers, and its access key is public by design (it can
 * only send email to the inbox it belongs to); it is read from
 * NEXT_PUBLIC_WEB3FORMS_KEY rather than written into the code.
 *
 * Before sending: the fields are validated, a hidden honeypot and a minimum
 * fill time turn away simple bots, and this browser can send at most a few
 * messages in ten minutes. Web3Forms runs its own spam check too. While it
 * sends, a light runs along a pixel bar. Only when Web3Forms answers
 * success: true is the note replaced by the thank-you (with a "Delivered"
 * postmark) and the envelope buddy (MailFab) says "Sent!". Any failure keeps
 * everything typed and says what happened, with the address to write to.
 *
 * CopyEmail: the address with a copy button. LocalTime: the time in Ahmedabad.
 */

type Field = "name" | "email" | "type" | "idea";
type Errors = Partial<Record<Field, string>>;
type Values = Record<Field, string>;
type Status = "idle" | "sending" | "sent";
type ErrorKey = keyof typeof contact.form.errors;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_IDEA = 3000;
const ORDER: Field[] = ["name", "email", "type", "idea"];
const BAR = 12; // cells in the sending bar
const MIN_FILL_MS = 2000; // faster than a person can fill it in
const TIMEOUT_MS = 20_000;

/** Sends left in this browser's window (localStorage; a courtesy limit, not security). */
const SENT_KEY = "cf-sent";
function recentSends(): number[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]");
    const since = Date.now() - web3forms.limitWindowMs;
    return Array.isArray(list) ? list.filter((t): t is number => typeof t === "number" && t > since) : [];
  } catch {
    return [];
  }
}
function noteSend() {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify([...recentSends(), Date.now()]));
  } catch {
    /* storage blocked (private mode): no local limit, Web3Forms still limits */
  }
}

function check(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Tell me your name.";
  if (!EMAIL.test(v.email.trim())) e.email = "That email doesn’t look right.";
  if (!v.type) e.type = "Pick what you have in mind.";
  if (v.idea.trim().length < 10) e.idea = "A few more words, please.";
  return e;
}

/**
 * Sends the enquiry to Web3Forms. Resolves with the outcome; only "sent" means
 * Web3Forms accepted it (HTTP 2xx and success: true).
 */
async function sendToWeb3Forms(key: string, v: Values): Promise<"sent" | ErrorKey> {
  const body = new FormData();
  body.set("access_key", key);
  body.set("subject", `${web3forms.subject}: ${v.name} · ${v.type}`);
  body.set("from_name", web3forms.fromName);
  // "email" is also the Reply-To on Web3Forms, so Reply answers the visitor.
  body.set("name", v.name);
  body.set("email", v.email);
  body.set("project_type", v.type);
  body.set("message", v.idea);
  body.set("botcheck", ""); // Web3Forms' own honeypot field: always empty from people

  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    // No headers on purpose: the browser sets the multipart boundary itself.
    const res = await fetch(web3forms.endpoint, { method: "POST", body, signal: ctrl.signal });
    let data: { success?: boolean; message?: string } = {};
    try {
      data = await res.json();
    } catch {
      /* not JSON: treated as a failure below */
    }
    if (res.ok && data.success === true) return "sent";
    if (res.status === 429) return "rate_limited";
    // Logged for the site owner (status and Web3Forms' own message, no form data).
    console.warn("[contact] Web3Forms refused the message", res.status, data.message ?? "");
    return "send_failed";
  } catch (err) {
    console.warn("[contact] Could not reach Web3Forms", err instanceof Error ? err.name : err);
    return "network";
  } finally {
    window.clearTimeout(timer);
  }
}

export function ContactForm() {
  const f = contact.form;
  const [v, setV] = useState<Values>({ name: "", email: "", type: "", idea: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState<ErrorKey | null>(null);
  const [sent, setSent] = useState<{ name: string; email: string; time: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  const set = (k: Field, val: string) => {
    const next = { ...v, [k]: val };
    setV(next);
    // Once a field has been left, keep its message live while it is fixed.
    if (touched[k]) setErrors((e) => ({ ...e, [k]: check(next)[k] }));
  };
  const leave = (k: Field) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((e) => ({ ...e, [k]: check(v)[k] }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const found = check(v);
    setErrors(found);
    setTouched({ name: true, email: true, type: true, idea: true });
    if (Object.keys(found).length) {
      // Take the visitor to the first line that needs a look.
      const first = ORDER.find((k) => found[k]);
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    setNotice(null);
    const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!key) {
      console.warn("[contact] NEXT_PUBLIC_WEB3FORMS_KEY is not set; nothing was sent.");
      setNotice("not_configured");
      return;
    }
    // Bots fill the hidden field or submit instantly; neither is sent.
    const trap = formRef.current?.querySelector<HTMLInputElement>('input[name="website"]')?.value ?? "";
    if (trap) {
      setNotice("send_failed");
      return;
    }
    if (Date.now() - openedAt.current < MIN_FILL_MS) {
      setNotice("too_fast");
      return;
    }
    if (recentSends().length >= web3forms.limitPerWindow) {
      setNotice("rate_limited");
      return;
    }

    setStatus("sending");
    const clean: Values = { name: v.name.trim(), email: v.email.trim(), type: v.type, idea: v.idea.trim() };
    const outcome = await sendToWeb3Forms(key, clean);
    if (outcome === "sent") {
      noteSend();
      const time = new Intl.DateTimeFormat("en-US", IST_CLOCK).format(new Date());
      setSent({ name: clean.name, email: clean.email, time });
      setStatus("sent");
      window.dispatchEvent(new CustomEvent("mailfab:say", { detail: "Sent!" }));
      return;
    }
    setStatus("idle");
    setNotice(outcome);
  };

  const reset = () => {
    setV({ name: "", email: "", type: "", idea: "" });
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
                <i key={i} style={{ animationDelay: `${i * 70}ms` }} />
              ))}
            </span>
            <span className="cf__progress-t">{f.sending}…</span>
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
