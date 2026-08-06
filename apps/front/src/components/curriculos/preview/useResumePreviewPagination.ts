import { SyntheticEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  A4_PAGE_HEIGHT,
  type IframeWithResizeObserver,
} from './resumePreview.constants';

interface UseResumePreviewPaginationOptions {
  isPublic: boolean;
}

function preventDefaultEvent(event: Event) {
  event.preventDefault();
}

export function useResumePreviewPagination({ isPublic }: UseResumePreviewPaginationOptions) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const fullscreenIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [iframeHeight, setIframeHeight] = useState(1050);
  const [fullscreenIframeHeight, setFullscreenIframeHeight] = useState(1050);
  const [pageCount, setPageCount] = useState(1);

  useEffect(() => {
    const iframes = [iframeRef.current, fullscreenIframeRef.current] as Array<IframeWithResizeObserver | null>;
    return () => {
      iframes.forEach((iframe) => {
        if (iframe?._resizeObserver) {
          iframe._resizeObserver.disconnect();
          delete iframe._resizeObserver;
        }
      });
    };
  }, []);

  const handleIframeLoad = useCallback((
    pageIndex: number,
    event: SyntheticEvent<HTMLIFrameElement>,
    target: 'main' | 'fullscreen',
  ) => {
    const iframe = event.currentTarget;
    try {
      const doc = iframe.contentDocument;
      if (!doc) return;

      if (isPublic) {
        doc.addEventListener('copy', preventDefaultEvent);
        doc.addEventListener('cut', preventDefaultEvent);
        doc.addEventListener('contextmenu', preventDefaultEvent);
        doc.addEventListener('dragstart', preventDefaultEvent);
      }

      const updateHeightAndPagination = () => {
        if (!doc.body) return;

        const existingSpacers = doc.querySelectorAll('.preview-page-spacer');
        existingSpacers.forEach((element) => element.remove());

        const pageMarginTop = 32;
        const pageMarginBottom = 32;
        const targets = Array.from(doc.querySelectorAll('.avoid-break'));

        targets.forEach((targetElement) => {
          const element = targetElement as HTMLElement;
          const rect = element.getBoundingClientRect();
          const scrollTop = doc.documentElement.scrollTop || doc.body.scrollTop;
          const yTop = rect.top + scrollTop;
          const yBottom = rect.bottom + scrollTop;
          const elementPageIndex = Math.floor(yTop / A4_PAGE_HEIGHT);
          const pageBoundary = (elementPageIndex + 1) * A4_PAGE_HEIGHT;

          if (yBottom <= pageBoundary - pageMarginBottom) return;

          let elementToPush = element;
          const sectionBlock = element.closest('.section-block');
          if (sectionBlock) {
            const firstEntry = sectionBlock.querySelector('.entry.avoid-break');
            if (firstEntry === element) {
              elementToPush = sectionBlock as HTMLElement;
            }
          }

          const pushRect = elementToPush.getBoundingClientRect();
          const pushYTop = pushRect.top + scrollTop;
          const pushPageIndex = Math.floor(pushYTop / A4_PAGE_HEIGHT);
          const pushPageBoundary = (pushPageIndex + 1) * A4_PAGE_HEIGHT;
          const spacerHeight = pushPageBoundary + pageMarginTop - pushYTop;

          if (spacerHeight > 0 && spacerHeight < A4_PAGE_HEIGHT) {
            const spacer = doc.createElement('div');
            spacer.className = 'preview-page-spacer';
            spacer.style.height = `${spacerHeight}px`;
            spacer.style.width = '100%';
            spacer.style.clear = 'both';
            elementToPush.parentNode?.insertBefore(spacer, elementToPush);
          }
        });

        if (pageIndex === 0) {
          const scrollHeight = doc.body.scrollHeight;
          if (scrollHeight > 0) {
            if (target === 'main') {
              setIframeHeight(scrollHeight);
              setPageCount(Math.max(Math.ceil((scrollHeight - 10) / A4_PAGE_HEIGHT), 1));
            } else {
              setFullscreenIframeHeight(scrollHeight);
            }
          }
        }
      };

      updateHeightAndPagination();

      const resizeTarget = doc.body;
      if (resizeTarget && typeof window !== 'undefined' && 'ResizeObserver' in window) {
        const customIframe = iframe as IframeWithResizeObserver;
        if (customIframe._resizeObserver) {
          customIframe._resizeObserver.disconnect();
        }
        const observer = new ResizeObserver(() => {
          observer.disconnect();
          updateHeightAndPagination();
          observer.observe(resizeTarget);
        });
        observer.observe(resizeTarget);
        customIframe._resizeObserver = observer;
      }
    } catch (error) {
      console.error('Erro ao ajustar iframe:', error);
    }
  }, [isPublic]);

  return {
    iframeRef,
    fullscreenIframeRef,
    iframeHeight,
    fullscreenIframeHeight,
    pageCount,
    handleIframeLoad,
  };
}
