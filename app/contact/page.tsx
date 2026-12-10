import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbs, webPage } from "@/content/schema";
import type { CSSProperties } from "react";
import { ContactForm, CopyEmail, LocalTime } from "@/components/site/ContactForm";
import { PxButton } from "@/components/site/PxButton";
import { Contact } from "@/components/site/Sections";
import { SocialIcon, type SocialIconName } from "@/components/site/SocialIcon";
import { contact } from "@/content/contact";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import "./contact.css";

const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: site.imageAlt, type: "image/png" };

export const metadata: Metadata = {
  title: contact.meta.title,
  description: contact.meta.description,
  alternates: { canonical: "/contact" },
  openGraph: { title: contact.meta.title, description: contact.meta.description, type: "website", url: "/contact", siteName: profile.name, images: [shareImage] },
  twitter: { card: "summary_large_image", title: contact.meta.title, description: contact.meta.description, images: [shareImage] },
};

const elsewhere: { label: string; href: string; icon: SocialIconName }[] = [
  { label: "LinkedIn", href: profile.links.linkedin, icon: "linkedin" },
  { label: "Dribbble", href: profile.links.dribbble, icon: "dribbble" },
  { label: "Instagram", href: profile.links.instagram, icon: "instagram" },
  { label: "Behance", href: profile.links.behance, icon: "behance" },
];

/*
 * Contact: type first, then a note to finish.
 *
 * The title is set as one sentence over three lines: two in display type and,
 * between them, "deserve" written by hand, the way you'd scribble the word
 * that matters. The lead and the availability sit beside it. Below, the
 * enquiry form (a note the visitor completes, see ContactForm) and, beside it,
 * every direct way in: the email with a copy button, the profiles, the resume,
 * and where and what time it is for Krushal. The envelope buddy says "Sent!"
 * when a message goes through.
 */
export default function ContactPage() {
  const [l1, l2, l3] = contact.title;
  return (
    <>
      <JsonLd data={webPage("ContactPage", "/contact", contact.meta.title, contact.meta.description)} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
      <main id="main" className="pg ct">
        <header className="ct__head">
          <h1 className="ct__title" aria-label={contact.title.join(" ")}>
            <span className="ct__line display" style={{ "--i": 0 } as CSSProperties} aria-hidden="true">
              <span>{l1}</span>
            </span>
            <span className="ct__hand hand" aria-hidden="true">
              {l2}
            </span>
            <span className="ct__line ct__line--red display" style={{ "--i": 1 } as CSSProperties} aria-hidden="true">
              <span>{l3}</span>
            </span>
          </h1>
          <div className="ct__side">
            <p className="ct__lead">{contact.lead}</p>
            <p className="ct__avail">
              <i aria-hidden="true" />
              {contact.availability}
            </p>
          </div>
        </header>

        <div className="ct__body">
          <section className="ct__form" aria-labelledby="ct-form-title" data-reveal>
            <h2 id="ct-form-title" className="chap">
              <b>01</b>
              Tell me about it
            </h2>
            <ContactForm />
          </section>

          <aside className="ct__aside" aria-label="Other ways to reach me" data-reveal style={{ "--d": 1 } as CSSProperties}>
            <div className="ct__block">
              <h2 className="chap">
                <b>02</b>
                Or write directly
              </h2>
              <CopyEmail />
            </div>
            <div className="ct__block">
              <h2 className="chap">
                <b>03</b>
                Elsewhere
              </h2>
              <ul className="ct__social">
                {elsewhere.map((s) => (
                  <li key={s.label}>
                    <a className="soc" href={s.href} target="_blank" rel="noopener noreferrer">
                      <SocialIcon name={s.icon} />
                      <span className="soc__t">{s.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ct__block">
              <h2 className="chap">
                <b>04</b>
                The paperwork
              </h2>
              <PxButton href={profile.links.resume} icon="eyes" external>
                read the resume
              </PxButton>
            </div>
            <p className="ct__place">
              {contact.place}
              <br />
              <LocalTime />
            </p>
          </aside>
        </div>
      </main>
      <Contact />
    </>
  );
}
