import politecnicoLogo from '../../../assets/logos/Politecnico-2x.png';
import jiaoTongLogo from '../../../assets/logos/JiaoTong-2x.png';
import type { ProfileDataset } from '../../data/schema';

const EDU_LOGOS: Record<string, { src: string; alt: string; tone: string }> = {
  'Politecnico di Milano': { src: politecnicoLogo, alt: 'Politecnico di Milano', tone: 'cobalt-ink' },
  'Shanghai Jiao Tong University': { src: jiaoTongLogo, alt: 'Shanghai Jiao Tong University', tone: 'crimson-core' },
};

interface AboutSectionProps {
  profile: ProfileDataset | null;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section className="ds-band" id="about" aria-label="About, education, and contact">
      <div className="ds-band-label mono">
        <span>(03) — About &amp; Contact</span>
        <span>{profile?.location ?? 'Milan, IT'}</span>
      </div>
      <h2 className="ds-display reveal" data-cursor="difference">
        Built to ship.
      </h2>

      <div className="pf-about-body">
        <p className="ds-lead" data-cursor="lens">
          {profile?.seeking ??
            'Open to UX Engineer, Design Engineer, and Product SWE roles across Europe.'}
        </p>

        {profile?.education.map((edu, idx) => {
          const logo = EDU_LOGOS[edu.school];
          return (
            <div
              key={edu.school}
              className="type-band"
              style={{
                background: idx % 2 === 0 ? 'var(--paper-2)' : 'var(--tonal-1)',
                gap: 12,
              }}
              data-cursor="surface"
            >
              <div className="type-level__head mono" style={{ alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, color: 'var(--ink)' }}>
                  {logo && (
                    <span
                      className="tech-brick tech-brick--xl pf-brand-tile pf-brand-tile--uni"
                      style={{ background: `var(--brick-${logo.tone}-bg)` }}
                      title={logo.alt}
                    >
                      <img src={logo.src} alt={logo.alt} className="pf-brand-tile__img" />
                    </span>
                  )}
                  {edu.school}
                </span>
                <span className="soft">{edu.period}</span>
              </div>
              <p style={{ fontWeight: 600, fontSize: 18 }}>{edu.degree}</p>
              <p className="ds-prose">{edu.details}</p>
            </div>
          );
        })}

        <div className="cta-row">
          <a
            className="btn interactive-pulse"
            href={`mailto:${profile?.contact.email ?? 'giovannitommasi95@gmail.com'}`}
            data-cursor="action"
            data-magnetic
          >
            Get in touch
          </a>
          <a
            className="btn ghost interactive-pulse"
            href="cv/Giovanni-Tommasi-CV.pdf"
            target="_blank"
            rel="noreferrer"
            data-cursor="action"
            data-magnetic
          >
            CV PDF ↗
          </a>
          <a
            className="btn ghost interactive-pulse"
            href="cv/Giovanni-Tommasi-CV.html"
            target="_blank"
            rel="noreferrer"
            data-cursor="action"
            data-magnetic
          >
            CV HTML ↗
          </a>
          <a
            className="btn ghost interactive-pulse"
            href={profile?.contact.github ?? 'https://github.com/Giogia'}
            target="_blank"
            rel="noreferrer"
            data-cursor="action"
            data-magnetic
          >
            GitHub ↗
          </a>
          <a
            className="btn ghost interactive-pulse"
            href={profile?.contact.linkedin ?? 'https://www.linkedin.com/in/giovanni-tommasi/'}
            target="_blank"
            rel="noreferrer"
            data-cursor="action"
            data-magnetic
          >
            LinkedIn ↗
          </a>
        </div>
      </div>
    </section>
  );
}
