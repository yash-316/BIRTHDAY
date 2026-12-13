import { family } from '../data/family'

// Layered SVG family with separately jointed arms. Used by the lightweight
// fallback and as the closing portrait when no family photo is set.
// CSS variables --clap, --cheer, --knife, --slice (0..1) drive the movement.

function Head({ p }) {
  const female = p.hair === 'long' || p.hair === 'bun'
  return (
    <g className="ill-head">
      {p.hair === 'long' && <path d="M-33 -168 q-10 50 -4 82 q37 16 74 0 q6 -32 -4 -82z" fill={p.hairColor} />}
      {p.hair === 'bun' && <circle cx="0" cy="-200" r="17" fill={p.hairColor} />}
      <rect x="-8" y="-136" width="16" height="18" fill={p.skin} />
      <circle cx="-30" cy="-159" r="7" fill={p.skin} />
      <circle cx="30" cy="-159" r="7" fill={p.skin} />
      <ellipse cx="0" cy="-161" rx="30" ry="33" fill={p.skin} />
      <path
        d={
          p.hair === 'spiky'
            ? 'M-31 -165 L-30 -188 L-19 -184 L-14 -203 L-3 -191 L9 -205 L15 -189 L28 -195 L31 -165 Q18 -186 0 -182 Q-20 -186 -31 -165Z'
            : p.hair === 'side'
              ? 'M-31 -160 Q-36 -198 2 -198 Q36 -198 31 -160 Q27 -184 14 -183 Q-6 -176 -25 -181 Q-30 -172 -31 -160Z'
              : 'M-31 -158 Q-35 -197 0 -197 Q35 -197 31 -158 Q24 -184 0 -181 Q-24 -184 -31 -158Z'
        }
        fill={p.hairColor}
      />
      <g className="ill-eyes" fill="#2c1810">
        <ellipse cx="-11" cy="-162" rx="3.4" ry="4.4" />
        <ellipse cx="11" cy="-162" rx="3.4" ry="4.4" />
      </g>
      <path d="M-17 -172 q6 -4 12 0 M5 -172 q6 -4 12 0" stroke={p.hairColor} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="-18" cy="-150" r="5" fill="#e0685e" opacity=".3" />
      <circle cx="18" cy="-150" r="5" fill="#e0685e" opacity=".3" />
      <path d="M-11 -148 Q0 -135 11 -148 Q0 -144 -11 -148Z" fill={female ? '#a8323f' : '#7a3329'} stroke={female ? '#a8323f' : '#7a3329'} strokeWidth="2" strokeLinejoin="round" />
      {p.mustache && <path d="M-13 -148 q7 -8 13 -3 q6 -5 13 3 q-7 -1 -13 0 q-6 -1 -13 0z" fill={p.hairColor} />}
      {p.glasses && (
        <g fill="none" stroke="#3d2a12" strokeWidth="1.8">
          <circle cx="-11" cy="-162" r="9" />
          <circle cx="11" cy="-162" r="9" />
          <path d="M-2 -162h4" />
        </g>
      )}
      {p.id === 'mother' && <circle cx="0" cy="-174" r="2.2" fill="#b3122b" />}
    </g>
  )
}

function Arm({ p, side, father }) {
  const sleeveShort = p.outfit === 'tee' || p.outfit === 'dress' || p.outfit === 'saree'
  return (
    <g transform={`translate(${side * 30} -108)`}>
      <g className={`ill-arm ill-arm-${side < 0 ? 'l' : 'r'} ${father ? 'ill-father' : 'ill-clapper'}`}>
        <path d={`M0 0 L${side * 7} 34`} stroke={p.top} strokeWidth="17" strokeLinecap="round" />
        <g transform={`translate(${side * 7} 34)`}>
          <g className="ill-fore">
            <path d="M0 0 L0 32" stroke={sleeveShort ? p.skin : p.top} strokeWidth="12" strokeLinecap="round" />
            <circle cx="0" cy="38" r="8.5" fill={p.skin} />
            {father && side < 0 && (
              <g className="ill-knife" transform="translate(0 38)">
                <rect x="-3" y="-4" width="6" height="16" rx="3" fill="#4a2a18" />
                <path d="M-3 12 h6 v30 q-3 6 -6 0z" fill="#e9eef5" />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  )
}

function Person({ p, x, i }) {
  const gown = p.outfit === 'dress' || p.outfit === 'saree'
  const father = p.id === 'father'
  return (
    <g transform={`translate(${x} 300) scale(${p.height})`}>
      <g className={`ill-person ${father || p.id === 'mother' ? '' : 'ill-hopper'}`} style={{ animationDelay: `${i * -0.7}s` }}>
        {!gown && <path d="M-22 -40 L-18 80 M22 -40 L18 80" stroke={p.bottom} strokeWidth="24" strokeLinecap="round" />}
        {gown && <path d="M-26 -55 L-48 80 Q0 94 48 80 L26 -55Z" fill={p.bottom} />}
        <path d={p.outfit === 'kurta' ? 'M-34 -112 Q0 -132 34 -112 L36 0 Q0 8 -36 0Z' : 'M-33 -112 Q0 -132 33 -112 L26 -45 Q0 -38 -26 -45Z'} fill={p.top} />
        {p.outfit === 'saree' && <path d="M-24 -48 L26 -120" stroke={p.accent} strokeWidth="11" strokeLinecap="round" />}
        {(p.outfit === 'kurta' || p.outfit === 'shirt') && <path d="M0 -118 V-62" stroke={p.accent} strokeWidth="5" />}
        <Head p={p} />
        <Arm p={p} side={-1} father={father} />
        <Arm p={p} side={1} father={father} />
      </g>
    </g>
  )
}

export default function FamilyIllustration({ cake = true, className = '' }) {
  return (
    <svg viewBox="20 60 580 360" className={`family-ill ${className}`} role="img" aria-label="Illustration of the five of us celebrating together">
      {family.map((p, i) => (
        <Person key={p.id} p={p} i={i} x={310 + p.x * 180} />
      ))}
      <path d="M40 318 H580 L568 420 H52Z" fill="#efe2c8" />
      <rect x="32" y="306" width="556" height="18" rx="6" fill="#f7f0e0" />
      <path d="M50 372 H570" stroke="#d4a85c" strokeWidth="6" />
      {cake && (
        <g transform="translate(310 306)">
          <ellipse cx="0" cy="0" rx="78" ry="9" fill="#d4a85c" />
          <rect x="-58" y="-52" width="116" height="52" rx="6" fill="#fbeedb" />
          <rect x="-58" y="-30" width="116" height="8" fill="#d98b95" />
          <path d="M-58 -46 q0 -10 10 -10 h96 q10 0 10 10 q-7 18 -14 0 q-9 24 -18 0 q-8 14 -16 0 q-10 22 -20 0 q-8 16 -16 0 q-9 22 -18 0 q-9 16 -18 0z" fill="#6b3b24" />
          <g className="ill-slice">
            <path d="M-17 -51 H17 V0 H-17Z" fill="#fbeedb" />
            <path d="M-17 -26 H17" stroke="#d98b95" strokeWidth="8" />
            <g className="ill-layers">
              <path d="M-17 -51 H17 V0 H-17Z" fill="#8a5432" stroke="#fbeedb" strokeWidth="4" />
              <path d="M-16 -34 H16 M-16 -18 H16" stroke="#f3d9c0" strokeWidth="6" />
            </g>
            <path d="M-17 -54 H17" stroke="#6b3b24" strokeWidth="8" />
          </g>
          {[-40, -22, 0, 22, 40].map((cx, i) => (
            <g key={cx}>
              <rect x={cx - 2.5} y="-76" width="5" height="21" fill={i % 2 ? '#e8c27a' : '#8fb0e0'} />
              <ellipse className="ill-flame" style={{ animationDelay: `${i * -0.23}s` }} cx={cx} cy="-83" rx="4" ry="8" fill="#ffd25e" />
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}
