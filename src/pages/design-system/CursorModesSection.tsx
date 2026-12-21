interface CursorSpec {
  mode: string;
  label: string;
  target: string;
  previewClass: string;
}

const CURSOR_SPECS: readonly CursorSpec[] = [
  { mode: '', label: 'Default', target: 'Idle canvas', previewClass: 'cursor-preview--default' },
  { mode: 'lens', label: 'Lens', target: 'Body prose · selectable', previewClass: 'cursor-preview--lens' },
  { mode: 'difference', label: 'Difference', target: 'Display titles', previewClass: 'cursor-preview--difference' },
  { mode: 'surface', label: 'Surface', target: 'Cards & panels', previewClass: 'cursor-preview--surface' },
  { mode: 'action', label: 'Action', target: 'Buttons & CTAs', previewClass: 'cursor-preview--action' },
  { mode: 'link', label: 'Link', target: 'Inline links', previewClass: 'cursor-preview--link' },
  { mode: 'row', label: 'Row', target: 'Work index rows', previewClass: 'cursor-preview--row' },
  { mode: 'chip', label: 'Chip', target: 'Toolbar & controls', previewClass: 'cursor-preview--chip' },
];

export function CursorModesSection() {
  return (
    <section className="ds-band" id="secondary">
      <div className="ds-band-label mono">
        <span>(10) — Cursor modes</span>
        <span>Desktop only</span>
      </div>
      <h2 className="ds-display reveal" data-cursor="difference">
        Reactive cursor.
      </h2>
      <p className="ds-prose reveal reveal-d1" data-cursor="lens">
        On by default on desktop. Remaps across prose, titles, surfaces, buttons, rows, and chips
        — with native text selection and subtle loupe magnification in lens mode. Hidden on touch
        devices.
      </p>

      <div className="cursor-grid reveal reveal-d2">
        {CURSOR_SPECS.map((spec) => (
          <div
            key={spec.label}
            className="cursor-card"
            data-cursor={spec.mode || undefined}
          >
            <div className="cursor-card__stage" aria-hidden="true">
              <span className={`cursor-preview ${spec.previewClass}`} />
            </div>
            <div>
              <p className="mono" style={{ color: 'var(--ink)' }}>{spec.label}</p>
              <p className="mono soft" style={{ marginTop: 4 }}>{spec.target}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
