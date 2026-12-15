import { useState, type ReactNode } from 'react';
import { tu } from './ui';

/** A vertical list reorderable by drag-and-drop or ↑/↓ buttons. */
export default function SortableList<T>({ items, onChange, getKey, render, label, onMove }: {
  items: T[];
  onChange: (items: T[]) => void;
  getKey: (item: T) => string | number;
  render: (item: T, index: number) => ReactNode;
  /** Names the item in its buttons' labels ("Move Resize up"). */
  label?: (item: T) => string;
  /** Told after a move, e.g. to announce it. */
  onMove?: (item: T, to: number) => void;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
    onMove?.(x, to);
  };
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {items.map((item, i) => (
        <li
          key={getKey(item)}
          draggable
          onDragStart={() => setDrag(i)}
          onDragOver={(e) => { e.preventDefault(); if (drag !== null && drag !== i) { move(drag, i); setDrag(i); } }}
          onDragEnd={() => setDrag(null)}
          className="panel"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', cursor: 'grab', opacity: drag === i ? 0.5 : 1 }}
        >
          <span className="muted" aria-hidden>⋮⋮</span>
          <div style={{ flex: 1, minWidth: 0 }}>{render(item, i)}</div>
          <button type="button" className="btn ghost" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={label ? tu('moveItemUp', { item: label(item) }) : tu('moveUp')}>↑</button>
          <button type="button" className="btn ghost" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label={label ? tu('moveItemDown', { item: label(item) }) : tu('moveDown')}>↓</button>
          <button type="button" className="btn ghost" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={label ? tu('removeItem', { item: label(item) }) : tu('remove')}>✕</button>
        </li>
      ))}
    </ul>
  );
}
