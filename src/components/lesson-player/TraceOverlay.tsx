import { useEffect, useId, useState, type RefObject } from "react";
export function TraceOverlay({
  container,
  edges,
}: {
  container: RefObject<HTMLDivElement | null>;
  edges: Array<{ from: string; to: string }>;
}) {
  const id = useId().replace(/:/g, "");
  const [lines, setLines] = useState<Array<{ x1: number; y1: number; x2: number; y2: number }>>([]);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const measure = () => {
      const bounds = root.getBoundingClientRect();
      setLines(
        edges.flatMap((edge) => {
          const from = root.querySelector(`[role="gridcell"][aria-label="${edge.from}"]`),
            to = root.querySelector(`[role="gridcell"][aria-label="${edge.to}"]`);
          if (!from || !to) return [];
          const a = from.getBoundingClientRect(),
            b = to.getBoundingClientRect();
          return [
            {
              x1: a.x + a.width / 2 - bounds.x,
              y1: a.y + a.height / 2 - bounds.y,
              x2: b.x + b.width / 2 - bounds.x,
              y2: b.y + b.height / 2 - bounds.y,
            },
          ];
        }),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    root.addEventListener("scroll", measure, true);
    return () => {
      observer.disconnect();
      root.removeEventListener("scroll", measure, true);
    };
  }, [container, edges]);
  return (
    <svg
      className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-hidden text-primary"
      aria-label="Formula audit arrows"
    >
      <defs>
        <marker
          id={id}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
        </marker>
      </defs>
      {lines.map((l, i) => (
        <line key={i} {...l} stroke="currentColor" strokeWidth="2" markerEnd={`url(#${id})`} />
      ))}
    </svg>
  );
}
