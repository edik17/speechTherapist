import React, { useState, useId } from 'react';

interface MatAccordionContextType {
  openIndices: number[];
  toggleIndex: (index: number) => void;
  multi?: boolean;
}

const MatAccordionContext = React.createContext<MatAccordionContextType | null>(null);

export function MatAccordion({
  children,
  className = '',
  multi = false,
}: {
  children: React.ReactNode;
  className?: string;
  multi?: boolean;
}) {
  const [openIndices, setOpenIndices] = useState<number[]>([]);

  const toggleIndex = (index: number) => {
    setOpenIndices((prev) => {
      const isOpen = prev.includes(index);
      if (multi) {
        return isOpen ? prev.filter((i) => i !== index) : [...prev, index];
      }
      return isOpen ? [] : [index];
    });
  };

  return (
    <MatAccordionContext.Provider value={{ openIndices, toggleIndex, multi }}>
      <div className={`mat-accordion ${className}`}>{children}</div>
    </MatAccordionContext.Provider>
  );
}

interface MatExpansionPanelProps {
  children: React.ReactNode;
  className?: string;
  index?: number;
  expanded?: boolean;
  onToggle?: () => void;
}

export function MatExpansionPanel({
  children,
  className = '',
  index = 0,
  expanded: controlledExpanded,
  onToggle,
}: MatExpansionPanelProps) {
  const ctx = React.useContext(MatAccordionContext);
  const [internalExpanded, setInternalExpanded] = useState(false);
  const baseId = useId();
  const headerId = `${baseId}-header`;
  const panelId = `${baseId}-panel`;

  const isExpanded = controlledExpanded !== undefined
    ? controlledExpanded
    : ctx
    ? ctx.openIndices.includes(index)
    : internalExpanded;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else if (ctx) {
      ctx.toggleIndex(index);
    } else {
      setInternalExpanded(!internalExpanded);
    }
  };

  // Separiamo header e content
  let header: React.ReactNode = null;
  const content: React.ReactNode[] = [];

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && child.type === MatExpansionPanelHeader) {
      header = React.cloneElement(child as React.ReactElement<any>, {
        isExpanded,
        onClick: handleToggle,
        headerId,
        panelId,
      });
    } else {
      content.push(child);
    }
  });

  return (
    <div className={`mat-expansion-panel ${isExpanded ? 'mat-expanded' : ''} ${className}`}>
      {header}
      {isExpanded && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          className="mat-expansion-panel-content"
        >
          <div className="mat-expansion-panel-body">{content}</div>
        </div>
      )}
    </div>
  );
}

export function MatExpansionPanelHeader({
  children,
  className = '',
  isExpanded = false,
  onClick,
  headerId,
  panelId,
}: {
  children: React.ReactNode;
  className?: string;
  isExpanded?: boolean;
  onClick?: () => void;
  headerId?: string;
  panelId?: string;
}) {
  return (
    <button
      id={headerId}
      type="button"
      aria-expanded={isExpanded}
      aria-controls={panelId}
      className={`mat-expansion-panel-header ${className}`}
      onClick={onClick}
      style={{
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        background: 'transparent',
        border: 'none',
        textAlign: 'left',
        font: 'inherit',
        color: 'inherit',
      }}
    >
      <span style={{ flex: 1 }}>{children}</span>
      <span className="mat-expansion-indicator" aria-hidden="true" style={{ marginLeft: 16 }}>
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          style={{
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.25s ease',
          }}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </span>
    </button>
  );
}

export function MatPanelTitle({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={`mat-panel-title ${className}`}>{children}</span>;
}
