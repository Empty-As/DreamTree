import type { VideoItem } from '../types';
import { formatPlayCount } from '../format';
import { ArrowRightIcon, PlayIcon } from './Icons';

interface VideoListProps {
  status: 'loading' | 'ready' | 'error';
  videos: VideoItem[];
  message?: string;
  fallbackUrl: string;
  onRetry: () => void;
}

export function VideoList({
  status,
  videos,
  message,
  fallbackUrl,
  onRetry,
}: VideoListProps) {
  if (status === 'loading') {
    return (
      <div className="video-list" aria-busy="true" aria-label="正在搜索 B站视频">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="video-skeleton" key={index}>
            <div className="video-skeleton-cover" />
            <div className="video-skeleton-lines">
              <span />
              <span />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="video-empty">
        <p>{message || '这个关键词暂时没有找到合适的视频。'}</p>
        <div className="video-empty-actions">
          <button type="button" className="ghost-btn small" onClick={onRetry}>
            再搜一次
          </button>
          <a className="text-btn" href={fallbackUrl} target="_blank" rel="noreferrer">
            去 B站搜索
            <ArrowRightIcon size={13} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="video-list">
      {videos.map((video) => (
        <a
          className="video-card"
          key={video.bvid}
          href={video.url}
          target="_blank"
          rel="noreferrer"
        >
          <span className="video-cover">
            {video.cover ? (
              <img
                src={video.cover}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="video-cover-placeholder">B站</span>
            )}
            {video.duration && <span className="video-duration">{video.duration}</span>}
            <span className="video-play" aria-hidden="true">
              <PlayIcon size={12} />
            </span>
          </span>
          <span className="video-info">
            <span className="video-title">{video.title}</span>
            <span className="video-meta">
              <span>{video.author}</span>
              <span aria-hidden="true">·</span>
              <span>{formatPlayCount(video.play)}播放</span>
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}
