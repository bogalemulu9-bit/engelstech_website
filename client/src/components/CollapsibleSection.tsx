import { useState } from 'react';

interface Props {
  eyebrow: string;
  title: string;
  right?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function CollapsibleSection({ eyebrow, title, right, defaultOpen = true, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `cs-${title.replace(/\W+/g, '-').toLowerCase()}`;

  return (
    <>
      <div className={`collapsible-head section-head reveal${open ? ' open' : ''}`}>
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <div className="collapsible-title-row">
            <h2 className="h2">{title}</h2>
            <button
              className="collapsible-btn"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen((v) => !v)}
            >
              <svg
                className="collapsible-chevron"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path d="M4 6.5L9 11.5L14 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sr-only">{open ? 'Collapse' : 'Expand'} {title}</span>
            </button>
          </div>
        </div>
        {right}
      </div>
      <div id={id} className={`collapsible-body${open ? '' : ' closed'}`}>
        <div className="collapsible-inner">{children}</div>
      </div>
    </>
  );
}
