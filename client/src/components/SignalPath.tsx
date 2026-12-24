/**
 * Animated SVG signal/network paths for dark hero sections.
 * Renders as an absolutely-positioned overlay — parent needs position: relative.
 */
export function SignalPath() {
  return (
    <svg
      className="signal-svg"
      viewBox="0 0 1440 700"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* Main messenger path: bottom-left → top-right */}
      <path
        className="signal-path"
        d="M-40 680 C 200 660, 420 580, 580 440 S 760 180, 1000 120 S 1280 100, 1480 80"
        style={{ animationDuration: '22s' }}
      />
      {/* Secondary cross path */}
      <path
        className="signal-path"
        d="M1480 600 C 1200 580, 980 480, 820 360 S 600 180, 380 140 S 140 120, -40 100"
        style={{ animationDuration: '28s', animationDirection: 'reverse', strokeOpacity: 0.2 }}
      />
      {/* Short accent path */}
      <path
        className="signal-path"
        d="M 400 700 C 500 600, 600 500, 720 400 S 900 300, 1000 240"
        style={{ animationDuration: '16s', strokeOpacity: 0.15 }}
      />

      {/* Signal nodes — dots that pulse at path intersections */}
      <circle className="signal-node" cx="580" cy="440" r="3" style={{ animationDelay: '0s' }} />
      <circle className="signal-node" cx="1000" cy="120" r="3" style={{ animationDelay: '0.8s' }} />
      <circle className="signal-node" cx="820" cy="360" r="3" style={{ animationDelay: '1.6s' }} />
      <circle className="signal-node" cx="380" cy="140" r="3" style={{ animationDelay: '2.4s' }} />
      <circle className="signal-node" cx="720" cy="400" r="2.5" style={{ animationDelay: '3.2s' }} />
    </svg>
  );
}
