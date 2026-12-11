'use client';

import { Bookmark } from 'lucide-react';
import { useEffect, useState } from 'react';
import { isSaved, observeReadingList, setSaved } from '@/lib/reading-list';

type Props = { id: string; title: string; compact?: boolean };

export function SaveNote({ id, title, compact = false }: Props) {
  const [enhanced, setEnhanced] = useState(false);
  const [saved, setSavedState] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setEnhanced(true);
    const cleanup = observeReadingList(() => setSavedState(isSaved(id)));
    return cleanup;
  }, [id]);

  return (
    <div data-save-note={id} hidden={!enhanced}>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={compact ? `稍后读，${title}` : undefined}
        title={saved ? '从稍后读移除' : '加入稍后读'}
        className={compact ? 'save-note compact' : 'save-note'}
        onClick={() => {
          try {
            setSaved(id, !isSaved(id));
            setMessage('');
          } catch {
            setMessage('当前浏览器无法保存阅读清单。');
          }
        }}
      >
        <Bookmark className="size-4" aria-hidden="true" />
        {compact ? null : <span>稍后读</span>}
      </button>
      <span role="status" className="text-xs text-muted-foreground">
        {message}
      </span>
    </div>
  );
}
