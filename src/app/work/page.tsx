import {Suspense} from "react";
import {FlagshipShelf, RoleFlagships} from "@/components/flagship-showcase";
import {isFlagship} from "@/components/flagship-diagram";
import {pageMetadata} from '@/lib/seo';
import {RouteSchema} from '@/components/route-schema';
import {PageIntro,TextLink} from '@/components/ui';
import {KaaryaArt,ProjectCards} from '@/components/project-art';
import {ProjectCollection} from '@/components/project-collection';
import {getProjects} from '@/lib/content';
export const metadata=pageMetadata('/work');
export default function Work(){
 const projects=getProjects(),venture=projects.find(p=>p.slug==='kaarya-ai')!;
 const flags=projects.flatMap(({slug,title,description,category,proof})=>isFlagship(slug)?[{slug,title,description,category,proof}]:[]);
 const collection=projects.filter(p=>p.collection==='engineering').map(({slug,title,description,family,technologies,repository,proof})=>({slug,title,description,family,technologies,repository,proof}));
 return <div className="container page-body"><RouteSchema path="/work"/><PageIntro label="Selected work" title={<>Built to work.<br/><em>Open to inspection.</em></>}>A founder venture and a collection of engineering systems. Follow the decisions, inspect the code, and reproduce the behavior.</PageIntro><div className="work-jump-links"><a className="text-link" href="#flagships">Explore the five flagships</a><a className="text-link" href="#collection">Browse all 20 demos ↓</a></div><section className="work-index-feature" aria-label="Founder venture"><div className="venture-feature"><KaaryaArt/><div><span className="mono accent">FOUNDER VENTURE / AUG 2025 — PRESENT</span><h2>{venture.title}</h2><p>{venture.description}</p><div className="tag-list">{venture.technologies.map(t=><span key={t}>{t}</span>)}</div><TextLink href={`/work/${venture.slug}`}>Read the case study</TextLink></div></div></section><section id="flagships" className="selected-engineering" aria-labelledby="selected-title"><div id="selected" className="engineering-section-heading"><h2 id="selected-title">Flagship <em>engineering systems.</em></h2><p>Five systems with inspectable architecture, recorded behavior, and reproducible local setup.</p></div><Suspense fallback={<FlagshipShelf cards={flags}/>}><RoleFlagships cards={flags}/></Suspense></section><ProjectCollection projects={collection}/><section className="earlier-work"><div className="engineering-section-heading"><h2>Academic <em>foundations.</em></h2><p>Academic work and prototypes that laid the foundation.</p></div><ProjectCards projects={projects.filter(p=>!p.collection&&p.slug!=='kaarya-ai'&&p.slug!=='open-source-engineering')}/></section><TextLink href="/lab">Explore engineering concepts in the Lab</TextLink></div>;
}
