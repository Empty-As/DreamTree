import { useEffect, useRef, useState } from 'react';
import type { HistoryEntry } from '../types';
import { formatShortDate } from '../format';
import { CloseIcon } from './Icons';

interface HistoryMenuProps {
  history: HistoryEntry[];
  onOpen: (entry: HistoryEntry) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function HistoryMenu({
  history,
  onOpen,
  onRemove,
  onClear,
}: HistoryMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="history" ref={containerRef}>
      <button
        type="button"
        className="ghost-btn small"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        历史
        <span className="count-badge">{history.length}</span>
      </button>

      {open && (
        <div className="history-panel" role="menu">
          <div className="history-head">
            <span>最近的梦想</span>
            <button type="button" className="text-btn" onClick={onClear}>
              清空
            </button>
          </div>
          <ul className="history-list">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className="history-item"
                  role="menuitem"
                  onClick={() => {
                    onOpen(entry);
                    setOpen(false);
                  }}
                >
                  <span className="history-item-title">{entry.tree.title}</span>
                  <span className="history-item-meta">
                    {formatShortDate(entry.createdAt)} · {entry.goal}
                  </span>
                </button>
                <button
                  type="button"
                  className="history-remove"
                  aria-label={`删除「${entry.tree.title}」`}
                  onClick={() => onRemove(entry.id)}
                >
                  <CloseIcon size={13} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
