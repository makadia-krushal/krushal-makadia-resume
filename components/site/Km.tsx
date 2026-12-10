/**
 * The KM monogram. On hover or focus the full names slide out from behind
 * each initial (styles: .km in app/globals.css). Used in the header and footer.
 */
export function Km({ size }: { size?: number }) {
  return (
    <a className="km" href="/" style={size ? { fontSize: size } : undefined}>
      <span className="sr-only">Krushal Makadia, home</span>
      <span className="km__l" aria-hidden="true">K</span>
      <span className="km__r" aria-hidden="true">
        <span>rushal</span>
      </span>
      <span className="km__gap" aria-hidden="true" />
      <span className="km__l" aria-hidden="true">M</span>
      <span className="km__r" aria-hidden="true">
        <span>akadia</span>
      </span>
    </a>
  );
}
