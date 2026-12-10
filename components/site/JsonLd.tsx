/**
 * Structured data (schema.org) for search engines. The data is built from the
 * site's own content (content/schema.ts) and never from visitor input. The
 * "<" escape stops any text from closing the script tag early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
