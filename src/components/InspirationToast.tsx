import type { InspirationItem } from '../types';
import { ArrowRightIcon, CloseIcon, SparkIcon } from './Icons';

const KIND_LABELS: Record<InspirationItem['kind'], string> = {
  masterpiece: '好作品赏析',
  spark: '初心来信',
  milestone: '成长微光',
};

interface InspirationToastProps {
  item: InspirationItem | null;
  loading?: boolean;
  treeTitle?: string;
  onNext: () => void;
  onEnterTree?: () => void;
  onClose: () => void;
}

export function InspirationToast({
  item,
  loading = false,
  treeTitle,
  onNext,
  onEnterTree,
  onClose,
}: InspirationToastProps) {
  if (!item && !loading) return null;

  return (
    <aside
      className="inspiration-letter"
      role="status"
      aria-live="polite"
      aria-label="灵感与好作品推送"
    >
      <div className="letter-head">
        <span className="letter-plane-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none">
            <path
              d="M21 3L3 10.6l6.7 2.6L17.5 7.5l-5.7 7.8 2.6 6.7L21 3z"
              fill="currentColor"
              opacity="0.9"
            />
          </svg>
        </span>
        <span className="letter-kind">
          {item ? KIND_LABELS[item.kind] : '纸飞机正在送信…'}
        </span>
        {item?.creator && (
          <span className="letter-creator">{item.creator}</span>
        )}
        <button
          type="button"
          className="letter-close"
          onClick={onClose}
          aria-label="暂时收起灵感来信"
        >
          <CloseIcon size={13} />
        </button>
      </div>

      {loading && !item ? (
        <div className="letter-loading">
          <SparkIcon size={14} />
          <span>正在结合你的初心寻找打动人的好作品…</span>
        </div>
      ) : (
        item && (
          <>
            <h4 className="letter-title">{item.title}</h4>
            <p className="letter-message">{item.message}</p>
            {item.takeaway && (
              <p className="letter-takeaway">
                <SparkIcon size={11} />
                <span>{item.takeaway}</span>
              </p>
            )}

            <div className="letter-actions">
              <a
                className="letter-explore-btn"
                href={item.exploreUrl}
                target="_blank"
                rel="noreferrer"
              >
                {item.exploreLabel || '去欣赏作品'}
                <ArrowRightIcon size={12} />
              </a>

              {onEnterTree && treeTitle && (
                <button
                  type="button"
                  className="letter-secondary-btn"
                  onClick={onEnterTree}
                >
                  回到「{treeTitle.slice(0, 8)}」
                </button>
              )}

              <button
                type="button"
                className="letter-next-btn"
                onClick={onNext}
                disabled={loading}
              >
                {loading ? '寻找中…' : '换一封'}
              </button>
            </div>
          </>
        )
      )}
    </aside>
  );
}
