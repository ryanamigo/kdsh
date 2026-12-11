'use client';

import { ListVideo, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { appendSpecialSourceParam } from '@/lib/special-source.client';

function getEpisodeLink(rawUrl: string) {
  const value = rawUrl?.trim();
  if (!value) return '';

  try {
    const url = new URL(value, window.location.origin);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    if (
      url.origin === window.location.origin &&
      url.pathname === '/api/tvbox-bridge/play'
    ) {
      return appendSpecialSourceParam(url.href);
    }
    return url.href;
  } catch {
    return '';
  }
}

interface EpisodeLinksProps {
  episodes: string[];
  titles?: string[];
  currentIndex: number;
}

export default function EpisodeLinksButton({
  episodes,
  titles,
  currentIndex,
}: EpisodeLinksProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const links = open ? episodes.map(getEpisodeLink) : [];

  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(success);
    } catch {
      setMessage('无法访问剪贴板，请选中地址后手动复制。');
    }
  }

  return (
    <>
      <button
        type='button'
        title='查看剧集链接'
        aria-haspopup='dialog'
        onClick={() => {
          setMessage('');
          setOpen(true);
          dialogRef.current?.showModal();
        }}
        className='flex h-8 shrink-0 items-center gap-1 rounded-md bg-blue-600 px-2 text-xs font-medium text-white hover:bg-blue-700'
      >
        <ListVideo size={16} aria-hidden='true' />
        剧集链接
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onClose={() => setOpen(false)}
        onKeyDown={(event) => event.stopPropagation()}
        className='w-[min(36rem,92vw)] rounded-xl bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/50 dark:bg-gray-900 dark:text-gray-100'
      >
        <div className='flex max-h-[80vh] flex-col'>
          <header className='flex items-center justify-between border-b p-4 dark:border-gray-700'>
            <h2 id={headingId} className='font-semibold'>
              剧集链接（{episodes.length}）
            </h2>
            <button
              type='button'
              aria-label='关闭剧集链接'
              onClick={() => dialogRef.current?.close()}
              className='rounded p-2'
            >
              <X size={18} aria-hidden='true' />
            </button>
          </header>
          {open && (
            <ol className='min-h-0 overflow-y-auto overscroll-contain px-4'>
              {links.map((url, index) => {
                const title = titles?.[index]?.trim() || `第 ${index + 1} 集`;
                return (
                  <li
                    key={index}
                    className='border-b py-3 last:border-0 dark:border-gray-700'
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <span className='min-w-0 break-words text-sm font-medium'>
                        {title}
                        {index === currentIndex && (
                          <span className='ml-2 text-xs text-blue-600 dark:text-blue-400'>
                            当前集
                          </span>
                        )}
                      </span>
                      {url && (
                        <button
                          type='button'
                          aria-label={`复制${title}链接`}
                          onClick={() => copy(url, `${title}链接已复制`)}
                          className='shrink-0 rounded px-2 py-1 text-sm text-blue-600 dark:text-blue-400'
                        >
                          复制
                        </button>
                      )}
                    </div>
                    <p className='select-text break-all text-xs leading-relaxed text-gray-600 dark:text-gray-300'>
                      {url || '暂无播放链接'}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
          <footer className='flex items-center justify-between gap-3 border-t p-3 dark:border-gray-700'>
            <span role='status' className='text-xs'>
              {message}
            </span>
            <button
              type='button'
              disabled={!links.some(Boolean)}
              onClick={() =>
                copy(links.filter(Boolean).join('\n'), '已复制全部可用链接')
              }
              className='shrink-0 rounded-md bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-50'
            >
              复制全部链接
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}
