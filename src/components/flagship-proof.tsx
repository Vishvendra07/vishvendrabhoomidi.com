import data from "@/data/flagship-evidence.json";
import type { FlagshipSlug } from "./flagship-diagram";

export function FlagshipProof({ slug }: { slug: FlagshipSlug }) {
  const project = data[slug];
  return (
    <section className="flagship-evidence" aria-labelledby="flagship-evidence-title">
      <h2 id="flagship-evidence-title">Inspect the evidence</h2>
      <div className="flagship-evidence-grid">
        <figure className="flagship-recording">
          <video controls playsInline preload="none" poster={project.poster || undefined}
            aria-label={project.videoLabel} aria-describedby="flagship-recording-caption">
            <source src={`/media/flagships/${slug}/walkthrough.webm`} type="video/webm" />
            <a href={`/media/flagships/${slug}/walkthrough.webm`}>Download the walkthrough</a>
          </video>
          <figcaption id="flagship-recording-caption"><strong>{project.videoLabel}</strong> {project.caption}</figcaption>
        </figure>
        <div className="flagship-receipts">
          {project.proofs.map((proof, index) => (
            <details key={proof.name} open={index === 0}>
              <summary>{proof.name}</summary>
              <p>{proof.scope}</p>
              <div className="flagship-table-wrap" role="region" aria-label={proof.name} tabIndex={0}>
                <table>
                  <caption className="sr-only">{proof.name}</caption>
                  <thead><tr>{proof.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
                  <tbody>{proof.rows.map(([label, ...cells]) => (
                    <tr key={label}><th scope="row">{label}</th>{cells.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
            </details>
          ))}
          <a className="text-link" href={`${project.repository}/releases/tag/${project.release}`}>View tagged release {project.release}</a>
        </div>
      </div>
    </section>
  );
}
