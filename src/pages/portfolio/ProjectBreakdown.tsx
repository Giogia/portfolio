import type { ProjectEntry } from '../../data/schema';

interface ProjectBreakdownProps {
  project: ProjectEntry;
}

export function ProjectBreakdown({ project }: ProjectBreakdownProps) {
  return (
    <div className="pf-breakdown">
      {project.ndaNote && <p className="mono soft">{project.ndaNote}</p>}
      <div>
        <p className="mono soft" style={{ marginBottom: 10 }}>
          Key Highlights
        </p>
        <ul className="pf-breakdown__list">
          {project.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      {project.engineering.map((eng, i) => (
        <div key={i} className="pf-breakdown__grid">
          <div>
            <p className="mono soft" style={{ marginBottom: 6 }}>
              Challenge
            </p>
            <p className="ds-prose">{eng.challenge}</p>
          </div>
          <div>
            <p className="mono soft" style={{ marginBottom: 6 }}>
              Approach
            </p>
            <p className="ds-prose">{eng.approach}</p>
          </div>
          <div>
            <p className="mono soft" style={{ marginBottom: 6 }}>
              Trade-off
            </p>
            <p className="ds-prose">{eng.tradeoff}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
