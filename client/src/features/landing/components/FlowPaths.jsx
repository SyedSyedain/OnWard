/**
 * Thin lines that sweep across a section, each with a light running along it at its own pace.
 * Purely decorative: it sits behind the content and takes no clicks.
 */
const COUNT = 28;

function curve(index, side) {
  const x = index * 5 * side;
  const y = index * 6;
  return `M${-380 + x} ${-189 - y}C${-380 + x} ${-189 - y} ${-312 + x} ${216 - y} ${152 - x} ${343 - y}C${616 - x} ${470 - y} ${684 - x} ${875 - y} ${684 - x} ${875 - y}`;
}

export default function FlowPaths({ className = '' }) {
  return (
    <div className={`paths ${className}`} aria-hidden="true">
      {[1, -1].map((side) => (
        <svg key={side} viewBox="0 0 696 316" fill="none" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: COUNT }, (_, index) => (
            <path
              key={index}
              d={curve(index, side)}
              pathLength="1"
              data-accent={index % 6 === 3 || undefined}
              style={{ '--n': index, strokeWidth: 0.5 + index * 0.03 }}
            />
          ))}
        </svg>
      ))}
    </div>
  );
}
