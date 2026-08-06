export const IFRAME_BASE_WIDTH = 794;
export const A4_PAGE_HEIGHT = 1123;
export const DEFAULT_ZOOM = 55;
export const FULLSCREEN_DEFAULT_ZOOM = 90;
export const MIN_ZOOM = 35;
export const MAX_ZOOM = 125;
export const ZOOM_STEP = 10;

export interface IframeWithResizeObserver extends HTMLIFrameElement {
  _resizeObserver?: ResizeObserver;
}
