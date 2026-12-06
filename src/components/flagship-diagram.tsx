const compositions = {
  "agentbench-studio": {
    label: "Task suite, model adapters, state checks, and release gate",
    nodes: [[80, 91, "Task suite"], [199, 50, "Local models"], [199, 132, "State oracle"], [324, 91, "Release gate"]],
    lines: ["M 126 91 Q 145 91 151 50", "M 126 91 Q 145 91 151 132", "M 247 50 Q 263 50 276 91", "M 247 132 Q 263 132 276 91"],
  },
  relaygrid: {
    label: "Ingress, transactional outbox, partitioned broker, and guarded effect",
    nodes: [[64, 55, "Ingress"], [193, 55, "Outbox"], [324, 55, "Partitions"], [324, 134, "Effect ledger"], [193, 134, "Reconcile"]],
    lines: ["M 112 55 H 145", "M 241 55 H 276", "M 324 73 V 116", "M 276 134 H 241"],
  },
  incidentdesk: {
    label: "Two responders reconcile shared notes through persisted local and server state",
    nodes: [[75, 53, "Responder A"], [75, 133, "Offline tab"], [200, 93, "CRDT notes"], [325, 93, "Saved state"]],
    lines: ["M 123 53 H 134 Q 147 53 152 93", "M 123 133 H 134 Q 147 133 152 93", "M 248 93 H 277"],
  },
  deploybridge: {
    label: "Healthcare, logistics, and sales configurations converge on one deployment journal",
    nodes: [[70, 31, "Healthcare"], [70, 95, "Logistics"], [70, 159, "Sales"], [201, 95, "Mapped plan"], [330, 95, "Run journal"]],
    lines: ["M 118 31 H 132 Q 145 31 153 95", "M 118 95 H 153", "M 118 159 H 132 Q 145 159 153 95", "M 249 95 H 282"],
  },
  modelforge: {
    label: "Held-out BANKING77 evaluation compares the base, adapted, and quantized models",
    nodes: [[70, 95, "BANKING77"], [198, 31, "Base F16"], [198, 95, "Adapted F16"], [198, 159, "Adapted Q4"], [328, 95, "Compare"]],
    lines: ["M 118 95 Q 141 95 150 31", "M 118 95 H 150", "M 118 95 Q 141 95 150 159", "M 246 31 Q 270 31 280 95", "M 246 95 H 280", "M 246 159 Q 270 159 280 95"],
  },
} as const;

export type FlagshipSlug = keyof typeof compositions;
export function isFlagship(slug: string): slug is FlagshipSlug {
  return Object.hasOwn(compositions, slug);
}

export function FlagshipDiagram({ slug }: { slug: FlagshipSlug }) {
  const diagram = compositions[slug];
  return (
    <div className="project-illustration flagship-diagram" data-system={slug}>
      <svg viewBox="0 0 400 190" role="img" aria-label={diagram.label}>
        {diagram.lines.map((line, index) => (
          <g key={line}>
            <path className="flagship-wire" d={line} />
            <path className={`flagship-signal flagship-signal-${index % 3}`} d={line} pathLength={100} />
          </g>
        ))}
        {diagram.nodes.map(([x, y, label], index) => (
          <g key={label} className={index === diagram.nodes.length - 1 ? "flagship-node flagship-node-active" : "flagship-node"}>
            <rect x={x - 48} y={y - 17} width={96} height={34} rx={6} />
            <text x={x} y={y} dominantBaseline="central" textAnchor="middle">{label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
