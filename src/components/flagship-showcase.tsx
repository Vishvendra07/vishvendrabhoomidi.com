"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FlagshipDiagram, type FlagshipSlug } from "./flagship-diagram";

const roles = [
  ["all", "All roles"],
  ["applied-ai", "Applied AI"],
  ["backend", "Backend"],
  ["full-stack", "Full-Stack"],
  ["forward-deployed", "Forward Deployed"],
] as const;
type Role = (typeof roles)[number][0];

const priority: Record<Exclude<Role, "all">, FlagshipSlug[]> = {
  "applied-ai": ["agentbench-studio", "modelforge"],
  backend: ["relaygrid", "deploybridge"],
  "full-stack": ["incidentdesk", "agentbench-studio"],
  "forward-deployed": ["deploybridge", "agentbench-studio"],
};

export type FlagshipCard = { slug: FlagshipSlug; title: string; description: string; category: string; proof?: string };

export function FlagshipShelf({ cards }: { cards: FlagshipCard[] }) {
  return (
    <div className="flagship-shelf">
      {cards.map((p) => (
        <article className="flagship-shelf-item" key={p.slug}>
          <FlagshipDiagram slug={p.slug} />
          <div className="flagship-shelf-copy">
            <p className="flagship-category">{p.category}</p>
            <h3><Link href={`/work/${p.slug}`}>{p.title}</Link></h3>
            <p>{p.description}</p>
            <p className="flagship-shelf-proof">{p.proof}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function RoleFlagships({ cards }: { cards: FlagshipCard[] }) {
  const rawRole = useSearchParams()?.get("role");
  const selected = roles.find(([role]) => role === rawRole)?.[0] ?? "all";
  const preferred = selected === "all" ? [] : priority[selected];
  const reordered = [
    ...preferred.flatMap((slug) => cards.filter((card) => card.slug === slug)),
    ...cards.filter((card) => !preferred.includes(card.slug)),
  ];
  return (
    <>
      <nav className="flagship-role-nav" aria-label="Prioritize flagships by role">
        {roles.map(([role, label]) => (
          <Link key={role} href={role === "all" ? "/work#flagships" : `/work?role=${role}#flagships`}
            scroll={false} aria-current={selected === role ? "true" : undefined}>{label}</Link>
        ))}
      </nav>
      <FlagshipShelf cards={reordered} />
    </>
  );
}
