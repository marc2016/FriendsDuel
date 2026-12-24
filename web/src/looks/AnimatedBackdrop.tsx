// The stage of Trickfilm: a sunny valley at golden hour, as a 3D animated feature film would light
// it. A deep blue sky turns warm towards the horizon, a low sun glows behind soft rolling hills, and
// round clouds drift slowly by. Every shape is soft and rounded and lit from the sun, with a bright
// rim on top and a cool shade below. Only this backdrop knows these colours.
export function AnimatedBackdrop() {
  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="animated"
      className="stage-backdrop animated-backdrop"
    >
      <svg
        className="animated-valley"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="animated-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b3a8a" />
            <stop offset="0.38" stopColor="#3f74cc" />
            <stop offset="0.6" stopColor="#8db6ea" />
            <stop offset="0.75" stopColor="#ffd59a" />
            <stop offset="0.86" stopColor="#ffab6e" />
          </linearGradient>
          <radialGradient id="animated-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fffbe8" />
            <stop offset="0.18" stopColor="#fff0b8" />
            <stop offset="0.4" stopColor="#ffd27a" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffb36b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="animated-cloud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#fff6ee" />
            <stop offset="1" stopColor="#ffc9b0" />
          </linearGradient>
          <linearGradient id="animated-hills-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b59ad8" />
            <stop offset="1" stopColor="#7d74c4" />
          </linearGradient>
          <linearGradient id="animated-hills-middle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9fd36a" />
            <stop offset="0.35" stopColor="#5fae55" />
            <stop offset="1" stopColor="#2f7a4a" />
          </linearGradient>
          <linearGradient id="animated-hills-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7cc957" />
            <stop offset="0.3" stopColor="#3f9a48" />
            <stop offset="1" stopColor="#1d5a3c" />
          </linearGradient>
          <radialGradient id="animated-light" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff6c8" stopOpacity="0.95" />
            <stop offset="0.4" stopColor="#ffd86b" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
          </radialGradient>
          <filter id="animated-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        <rect width="1600" height="900" fill="url(#animated-sky)" />
        <circle cx="1180" cy="600" r="380" fill="url(#animated-sun)" />
        <circle cx="1180" cy="600" r="70" fill="#fffbea" />

        <g className="animated-clouds animated-clouds-slow" filter="url(#animated-soft)">
          <Cloud x={230} y={190} size={1.15} />
          <Cloud x={1290} y={150} size={0.95} />
        </g>
        <g className="animated-clouds animated-clouds-fast" filter="url(#animated-soft)">
          <Cloud x={620} y={300} size={0.7} />
          <Cloud x={1480} y={360} size={0.6} />
          <Cloud x={60} y={420} size={0.55} />
        </g>

        <path
          d="M0 640 C 180 560 330 560 480 610 C 640 660 760 560 930 575 C 1110 590 1220 520 1380 560 C 1480 585 1550 600 1600 590 L 1600 900 L 0 900 Z"
          fill="url(#animated-hills-far)"
        />
        <path
          d="M0 700 C 160 640 320 650 470 690 C 600 725 700 690 820 700 C 980 712 1080 650 1240 660 C 1400 670 1500 700 1600 690 L 1600 900 L 0 900 Z"
          fill="url(#animated-hills-middle)"
        />
        <path
          d="M0 700 C 160 640 320 650 470 690 C 600 725 700 690 820 700 C 980 712 1080 650 1240 660 C 1400 670 1500 700 1600 690"
          fill="none"
          stroke="#dff59a"
          strokeOpacity="0.7"
          strokeWidth="5"
          filter="url(#animated-soft)"
        />
        <path
          d="M0 790 C 220 740 420 760 600 790 C 720 810 880 810 1000 790 C 1180 760 1400 740 1600 780 L 1600 900 L 0 900 Z"
          fill="url(#animated-hills-near)"
        />

        <g className="animated-lights">
          <circle cx="240" cy="742" r="26" fill="url(#animated-light)" />
          <circle cx="410" cy="770" r="18" fill="url(#animated-light)" />
          <circle cx="1190" cy="758" r="22" fill="url(#animated-light)" />
          <circle cx="1380" cy="736" r="30" fill="url(#animated-light)" />
          <circle cx="760" cy="812" r="16" fill="url(#animated-light)" />
        </g>
      </svg>
    </div>
  )
}

function Cloud({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill="url(#animated-cloud)">
      <ellipse cx="0" cy="30" rx="150" ry="42" />
      <circle cx="-70" cy="10" r="52" />
      <circle cx="0" cy="-12" r="70" />
      <circle cx="78" cy="8" r="50" />
    </g>
  )
}
