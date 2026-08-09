import { useState } from 'react';
import {
  DEFAULT_ZOOM,
  FULLSCREEN_DEFAULT_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  ZOOM_STEP,
} from './resumePreview.constants';

export function useResumePreviewState() {
  const [zoom, setZoom] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_ZOOM;
    if (window.innerWidth < 640) return 40;
    if (window.innerWidth >= 1280) return 65;
    if (window.innerWidth >= 1024) return 60;
    return DEFAULT_ZOOM;
  });
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [fullscreenZoom, setFullscreenZoom] = useState(FULLSCREEN_DEFAULT_ZOOM);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isJobDescModalOpen, setIsJobDescModalOpen] = useState(false);
  const handleZoom = (direction: 'in' | 'out') => {
    setZoom((previousZoom) =>
      direction === 'in'
        ? Math.min(previousZoom + ZOOM_STEP, MAX_ZOOM)
        : Math.max(previousZoom - ZOOM_STEP, MIN_ZOOM),
    );
  };

  const handleFullscreenZoom = (direction: 'in' | 'out') => {
    setFullscreenZoom((previousZoom) =>
      direction === 'in'
        ? Math.min(previousZoom + ZOOM_STEP, MAX_ZOOM)
        : Math.max(previousZoom - ZOOM_STEP, MIN_ZOOM),
    );
  };

  const openFullscreenPreview = () => {
    setFullscreenZoom(FULLSCREEN_DEFAULT_ZOOM);
    setIsFullscreenOpen(true);
  };

  return {
    zoom,
    isFullscreenOpen,
    fullscreenZoom,
    templatePickerOpen,
    editModalOpen,
    isJobDescModalOpen,
    setIsFullscreenOpen,
    setTemplatePickerOpen,
    setEditModalOpen,
    setIsJobDescModalOpen,
    handleZoom,
    handleFullscreenZoom,
    openFullscreenPreview,
  };
}
