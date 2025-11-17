export default function Crosshair() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full aspect-square m-auto select-none"
      viewBox="-1.5 -1.5 3 3"
      vectorEffect="non-scaling-stroke"
    >
      <line x1={0} y1={0} x2={0} y2={-1} stroke="black" strokeWidth={0.02} />
      <line
        x1={0}
        y1={0}
        x2={-Math.sin((2 * Math.PI) / 3)}
        y2={-Math.cos((2 * Math.PI) / 3)}
        stroke="black"
        strokeWidth={0.02}
      />
      <line
        x1={0}
        y1={0}
        x2={-Math.sin((4 * Math.PI) / 3)}
        y2={-Math.cos((4 * Math.PI) / 3)}
        stroke="black"
        strokeWidth={0.02}
      />

      <line
        x1={0}
        y1={0}
        x2={0}
        y2={1}
        stroke="black"
        strokeWidth={0.02}
        strokeDasharray="5%"
      />
      <line
        x1={0}
        y1={0}
        x2={-Math.sin((2 * Math.PI) / 3)}
        y2={Math.cos((2 * Math.PI) / 3)}
        stroke="black"
        strokeWidth={0.02}
        strokeDasharray="5%"
      />
      <line
        x1={0}
        y1={0}
        x2={-Math.sin((4 * Math.PI) / 3)}
        y2={Math.cos((4 * Math.PI) / 3)}
        stroke="black"
        strokeWidth={0.02}
        strokeDasharray="5%"
      />
    </svg>
  )
}
