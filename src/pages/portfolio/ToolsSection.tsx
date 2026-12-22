import { Link } from 'react-router-dom';
import { BRICK_GROUPS, BRICK_ICON_LIST } from '../../components/bricks';

export function ToolsSection() {
  return (
    <div className="pf-tools reveal" aria-label="Stack and tools">
      <div className="ds-band-label mono" style={{ marginBottom: 0 }}>
        <span>Stack &amp; Tools · {BRICK_ICON_LIST.length}</span>
        <Link to="/tiles" className="pf-band-link" data-cursor="link">
          Explore all {BRICK_ICON_LIST.length} tiles
        </Link>
      </div>

      <div className="pf-tools__groups">
        {BRICK_GROUPS.map((group) => {
          const items = BRICK_ICON_LIST.filter((item) => item.group === group.id);
          if (items.length === 0) return null;
          return (
            <div key={group.id} className="pf-tools__group">
              <span className="mono pf-tools__label">{group.label}</span>
              <div className="pf-tools__items">
                {items.map((tool) => (
                  <a
                    key={tool.id}
                    href={tool.url}
                    target="_blank"
                    rel="noreferrer"
                    className="pf-tool-chip"
                    data-cursor="link"
                  >
                    <span className="pf-tool-chip__icon" aria-hidden="true">
                      {tool.render()}
                    </span>
                    <span>{tool.label}</span>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
