import type { CSSProperties, ReactNode } from "react";

/**
 * The seven drawings beside "How I think", one per step. Each is its own small
 * composition in the same hairline language (ink strokes, one red accent) and
 * is drawn in a 400 x 400 box. Elements marked "d" are strokes that draw
 * themselves in; elements marked "a" fade and settle in. The order each one
 * appears in is set with --i (see n()).
 */
const n = (i: number): CSSProperties => ({ ["--i" as string]: i });

/* 01 · Understand the problem: who it is for, and what the business needs. */
function Understand() {
  return (
    <>
      <circle className="d" cx="150" cy="200" r="105" pathLength={1} style={n(0)} />
      <circle className="d" cx="250" cy="200" r="105" pathLength={1} style={n(1)} />
      <path className="a lens" d="M200 107.7 A105 105 0 0 1 200 292.3 A105 105 0 0 1 200 107.7 Z" style={n(4)} />
      <text className="a" x="95" y="204" textAnchor="middle" style={n(5)}>
        who it&rsquo;s for
      </text>
      <text className="a" x="305" y="204" textAnchor="middle" style={n(6)}>
        the business
      </text>
      <g className="pl pl--dot">
        <circle className="a dot" cx="200" cy="200" r="9" style={n(7)} />
      </g>
    </>
  );
}

/* 02 · Research & explore: a sitemap, and one user's path through it. */
function Explore() {
  const kids = [90, 200, 310];
  const leaves = [62, 118, 172, 228, 282, 338];
  return (
    <>
      <rect className="d node" x="150" y="40" width="100" height="34" rx="4" pathLength={1} style={n(0)} />
      <path className="d" d="M200 74 V107 M90 107 H310 M90 107 V140 M200 107 V140 M310 107 V140" pathLength={1} style={n(1)} />
      {kids.map((c, i) => (
        <rect key={c} className="d node" x={c - 30} y="140" width="60" height="34" rx="4" pathLength={1} style={n(2 + i)} />
      ))}
      <path
        className="d"
        d="M90 174 V212 M62 212 H118 M62 212 V250 M118 212 V250 M200 174 V212 M172 212 H228 M172 212 V250 M228 212 V250 M310 174 V212 M282 212 H338 M282 212 V250 M338 212 V250"
        pathLength={1}
        style={n(5)}
      />
      {leaves.map((c, i) => (
        <rect key={c} className="d node" x={c - 22} y="250" width="44" height="30" rx="4" pathLength={1} style={n(6 + i)} />
      ))}
      <path className="d red thick" d="M200 74 V140 M200 174 V212 H228 V250" pathLength={1} style={n(12)} />
      <path className="a red thick" d="M220 298 L227 306 L240 291" style={n(16)} />
      <circle className="runner" r="5" />
    </>
  );
}

/* 03 · Concept development: a rough sketch behind a clean screen, and a cursor. */
function Concept() {
  return (
    <>
      <g transform="rotate(-4 200 200)">
        <rect className="d ghost" x="104" y="44" width="192" height="320" rx="16" pathLength={1} style={n(0)} />
      </g>
      <rect className="d" x="110" y="40" width="180" height="320" rx="18" pathLength={1} style={n(1)} />
      <path className="d" d="M180 52 H220" pathLength={1} style={n(2)} />
      <rect className="d" x="126" y="66" width="148" height="14" rx="3" pathLength={1} style={n(3)} />
      <rect className="d" x="126" y="92" width="148" height="100" rx="3" pathLength={1} style={n(4)} />
      <path className="d faint" d="M126 92 L274 192 M274 92 L126 192" pathLength={1} style={n(5)} />
      <path className="d" d="M126 210 H266 M126 226 H250 M126 242 H258" pathLength={1} style={n(6)} />
      <rect className="a btn" x="126" y="300" width="148" height="36" rx="18" style={n(8)} />
      <path className="d red" d="M96 92 V192 M91 92 H101 M91 192 H101" pathLength={1} style={n(7)} />
      <g className="pl pl--cursor">
        <g className="a" style={n(10)}>
          <path className="arrow" d="M0 0 L0 24 L6.5 18.5 L11.5 29 L16 27 L11 16.5 L19.5 16.5 Z" transform="translate(240 308)" />
        </g>
      </g>
    </>
  );
}

/* 04 · Visual storytelling: type, set to a baseline, in a scale. */
function Story() {
  return (
    <>
      <text className="a big" x="30" y="262" style={{ ...n(2), fontSize: 190 }}>
        Aa
      </text>
      <path className="d" d="M20 262 H380" pathLength={1} style={n(0)} />
      <path className="d faint" d="M20 112 H380 M20 135 H380" pathLength={1} style={n(1)} />
      <path className="d red" d="M20 262 H380" pathLength={1} style={n(0)} />
      <text className="a big" x="258" y="262" style={{ ...n(4), fontSize: 84 }}>
        A
      </text>
      <text className="a big" x="316" y="262" style={{ ...n(5), fontSize: 50 }}>
        A
      </text>
      <text className="a big" x="352" y="262" style={{ ...n(6), fontSize: 30 }}>
        A
      </text>
      <text className="a" x="380" y="108" textAnchor="end" style={n(7)}>
        cap height
      </text>
      <text className="a" x="380" y="131" textAnchor="end" style={n(8)}>
        x height
      </text>
      <text className="a red-text" x="380" y="282" textAnchor="end" style={n(9)}>
        baseline
      </text>
    </>
  );
}

/* 05 · User experience: the same layout on web, tablet and phone. */
function Responsive() {
  return (
    <g transform="translate(0 -30)">
      {/* web */}
      <rect className="d" x="20" y="160" width="200" height="140" rx="6" pathLength={1} style={n(0)} />
      <g className="a" style={n(5)}>
        <rect className="blk" x="28" y="168" width="184" height="10" />
        <rect className="blk" x="28" y="186" width="112" height="62" />
        <rect className="blk" x="148" y="186" width="64" height="29" />
        <rect className="blk" x="148" y="219" width="64" height="29" />
        <rect className="cta" x="28" y="258" width="44" height="12" />
      </g>
      {/* tablet */}
      <rect className="d" x="236" y="184" width="80" height="116" rx="6" pathLength={1} style={n(1)} />
      <g className="a" style={n(6)}>
        <rect className="blk" x="242" y="190" width="68" height="8" />
        <rect className="blk" x="242" y="203" width="68" height="34" />
        <rect className="blk" x="242" y="243" width="32" height="22" />
        <rect className="blk" x="278" y="243" width="32" height="22" />
        <rect className="cta" x="242" y="272" width="28" height="9" />
      </g>
      {/* phone */}
      <rect className="d" x="332" y="202" width="48" height="98" rx="6" pathLength={1} style={n(2)} />
      <g className="a" style={n(7)}>
        <rect className="blk" x="338" y="208" width="36" height="6" />
        <rect className="blk" x="338" y="219" width="36" height="24" />
        <rect className="blk" x="338" y="248" width="36" height="15" />
        <rect className="blk" x="338" y="267" width="36" height="13" />
        <rect className="cta" x="338" y="285" width="22" height="7" />
      </g>
      {/* the same button, followed from size to size */}
      <path className="d red" d="M72 264 C150 264 170 276 242 276 M270 276 C300 276 310 288 338 288" pathLength={1} style={n(8)} />
      <text className="a" x="120" y="320" textAnchor="middle" style={n(9)}>
        web
      </text>
      <text className="a" x="276" y="320" textAnchor="middle" style={n(10)}>
        tablet
      </text>
      <text className="a" x="356" y="320" textAnchor="middle" style={n(11)}>
        phone
      </text>
    </g>
  );
}

/* 06 · Design systems: one master component, many instances, shared tokens. */
function System() {
  const cols = [100, 200, 300];
  const rows = [128, 172, 216];
  return (
    <>
      <rect className="a master" x="150" y="36" width="100" height="40" rx="20" style={n(0)} />
      <text className="a" x="262" y="60" style={n(1)}>
        master
      </text>
      <path className="d" d="M200 76 V104 M100 104 H300 M100 104 V128 M200 104 V128 M300 104 V128" pathLength={1} style={n(2)} />
      <path
        className="d"
        d="M100 158 V172 M100 202 V216 M200 158 V172 M200 202 V216 M300 158 V172 M300 202 V216"
        pathLength={1}
        style={n(3)}
      />
      {rows.map((y, r) =>
        cols.map((c, k) => (
          <rect key={`${r}-${k}`} className="a inst" x={c - 42} y={y} width="84" height="30" rx="15" style={n(4 + r * 3 + k)} />
        )),
      )}
      <g className="a" style={n(14)}>
        <circle className="swatch swatch--ink" cx="172" cy="302" r="13" />
        <circle className="swatch swatch--red" cx="200" cy="302" r="13" />
        <circle className="swatch swatch--cream" cx="228" cy="302" r="13" />
      </g>
      <text className="a" x="200" y="338" textAnchor="middle" style={n(15)}>
        tokens
      </text>
    </>
  );
}

/* 07 · Execution & refinement: from a rough draft to the shipped thing. */
function Ship() {
  return (
    <>
      <path
        className="d"
        d="M42 132 C70 128 110 134 158 130 C163 160 160 200 162 268 C130 272 90 266 40 270 C44 230 38 180 42 132 Z"
        pathLength={1}
        style={n(0)}
      />
      <path className="d faint" d="M58 150 L146 238 M58 182 L120 244 M80 148 L148 214 M58 214 L90 246" pathLength={1} style={n(1)} />
      <path className="d red" d="M174 204 H226 M214 192 L226 204 L214 216" pathLength={1} style={n(3)} />
      <path className="a spark" d="M200 124 Q202 136 214 138 Q202 140 200 152 Q198 140 186 138 Q198 136 200 124 Z" style={n(4)} />
      <rect className="a done" x="240" y="130" width="120" height="140" rx="10" style={n(5)} />
      <path className="d red thick" d="M270 202 L292 224 L332 176" pathLength={1} style={n(7)} />
      <path className="d" d="M40 330 H360 M40 322 V338 M200 322 V338 M360 322 V338" pathLength={1} style={n(8)} />
      <text className="a" x="40" y="356" style={n(9)}>
        draft
      </text>
      <text className="a" x="200" y="356" textAnchor="middle" style={n(10)}>
        build
      </text>
      <text className="a" x="360" y="356" textAnchor="end" style={n(11)}>
        ship
      </text>
      <circle className="runner runner--track" r="5" />
    </>
  );
}

export const SCENES: ReactNode[] = [<Understand />, <Explore />, <Concept />, <Story />, <Responsive />, <System />, <Ship />];
