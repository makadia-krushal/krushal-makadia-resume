import type { CSSProperties } from "react";
import { collab } from "@/content/contact";
import { profile } from "@/content/profile";
import { OpenContactButton } from "./ContactDrawer";
import { PixelVeil } from "./PixelVeil";
import "./CollabCta.css";

/*
 * The invitation to work together, set as type. It closes the Home, About,
 * Portfolio and case study pages, just above the footer (not the Contact
 * page, where the form already is). Copy: content/contact.ts → collab.
 *
 * Look: a quiet panel, a shade darker than the page, with a hairline border
 * and a short red rule on its top edge, so it reads as the place to act
 * without shouting.
 *
 * Composition: a "Z" read. The label sits top left, the first line runs from
 * the left, the second (red, with a blinking pixel cursor) is set from the
 * right, and the note and the button close it underneath.
 *
 * Motion: each line is uncovered by a pixel veil when it scrolls in (see
 * PixelVeil). The button opens the contact drawer over the page
 * (ContactDrawer.tsx); it is a real link to the Contact page underneath, so
 * it still works without script or in a new tab. The email address sits
 * beside it for anyone who would rather write straight away.
 */
export function CollabCta() {
  const { label, lines, body, button } = collab;
  return (
    <section className="collab" aria-labelledby="collab-title">
      <p className="collab__label" data-reveal>
        <i className="collab__dot" aria-hidden="true" />
        {label}
      </p>
      <h2 id="collab-title" className="collab__title display">
        {lines.map((line, i) => (
          <span key={line} className={`collab__line collab__line--${i + 1} veil-line`} data-reveal style={{ "--d": i } as CSSProperties}>
            <span className="collab__text">
              {line}
              {i === lines.length - 1 && <i className="collab__caret" aria-hidden="true" />}
            </span>
            <PixelVeil rows={9} seed={i} end={i === 1} />
          </span>
        ))}
      </h2>
      <div className="collab__foot" data-reveal style={{ "--d": 2 } as CSSProperties}>
        <p className="collab__body">{body}</p>
        <div className="collab__act">
          <OpenContactButton className="pxb--lg">{button}</OpenContactButton>
          <a className="collab__mail" href={`mailto:${profile.email}`}>
            or write to {profile.email}
          </a>
        </div>
      </div>
    </section>
  );
}
