import type { CSSProperties } from "react";
import { about } from "@/content/about";
import { profile } from "@/content/profile";
import { PixelVeil } from "./PixelVeil";
import { PxButton } from "./PxButton";

/*
 * The About page's ending: an invitation to work together, set as type.
 *
 * Composition: a "Z" read. The label sits top left, the first line runs from
 * the left, the second (red, with a blinking pixel cursor) is set from the
 * right, and the note and the button close it underneath.
 *
 * Motion: each line is uncovered by a pixel veil when it scrolls in (see
 * PixelVeil). The button is the site's pixel button at its large size; it
 * leads to the Contact page, and the email address sits beside it for anyone
 * who would rather write straight away.
 */
export function CollabCta() {
  const { label, lines, body, button } = about.collab;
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
          <PxButton className="pxb--lg" href="/contact" icon="arrow-right">
            {button}
          </PxButton>
          <a className="collab__mail" href={`mailto:${profile.email}`}>
            or write to {profile.email}
          </a>
        </div>
      </div>
    </section>
  );
}
