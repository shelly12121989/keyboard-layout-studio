/**
 * SVGキャンバスのズーム・パン座標計算ユーティリティ
 */

export interface ViewportState {
  panX: number
  panY: number
  zoom: number
}

export interface Point2D {
  x: number
  y: number
}

export interface Size2D {
  width: number
  height: number
}

export const CANVAS_ZOOM = {
  MIN: 0.2,
  MAX: 4,
  STEP_FACTOR: 1.25,
  FIT_PADDING_RATIO: 0.94,
  AUTO_FIT_MAX_ZOOM: 1,
  EXPLICIT_FIT_MAX_ZOOM: 2,
} as const

/**
 * ズーム倍率を許可範囲にクランプする
 */
export function clampZoom(
  zoom: number,
  minZoom: number = CANVAS_ZOOM.MIN,
  maxZoom: number = CANVAS_ZOOM.MAX
): number {
  if (!Number.isFinite(zoom)) return 1
  return Math.min(maxZoom, Math.max(minZoom, zoom))
}

/**
 * 指定した基準点（ビューポート座標）を固定したままズームした新しいビューポートを返す
 */
export function zoomAtPoint(
  viewport: ViewportState,
  anchor: Point2D,
  targetZoom: number,
  minZoom: number = CANVAS_ZOOM.MIN,
  maxZoom: number = CANVAS_ZOOM.MAX
): ViewportState {
  const safeZoom = viewport.zoom > 0 && Number.isFinite(viewport.zoom) ? viewport.zoom : 1
  const nextZoom = clampZoom(targetZoom, minZoom, maxZoom)
  const scale = nextZoom / safeZoom

  return {
    panX: anchor.x - scale * (anchor.x - viewport.panX),
    panY: anchor.y - scale * (anchor.y - viewport.panY),
    zoom: nextZoom,
  }
}

/**
 * 2本指ピンチ（拡大縮小＋平行移動）を適用した新しいビューポートを返す
 */
export function applyPinchGesture(
  viewport: ViewportState,
  prevMidpoint: Point2D,
  prevDistance: number,
  nextMidpoint: Point2D,
  nextDistance: number,
  minZoom: number = CANVAS_ZOOM.MIN,
  maxZoom: number = CANVAS_ZOOM.MAX
): ViewportState {
  const safeZoom = viewport.zoom > 0 && Number.isFinite(viewport.zoom) ? viewport.zoom : 1
  if (prevDistance <= 0 || nextDistance <= 0) {
    return {
      panX: viewport.panX + (nextMidpoint.x - prevMidpoint.x),
      panY: viewport.panY + (nextMidpoint.y - prevMidpoint.y),
      zoom: safeZoom,
    }
  }

  const nextZoom = clampZoom(safeZoom * (nextDistance / prevDistance), minZoom, maxZoom)
  const scale = nextZoom / safeZoom

  return {
    panX: nextMidpoint.x - scale * (prevMidpoint.x - viewport.panX),
    panY: nextMidpoint.y - scale * (prevMidpoint.y - viewport.panY),
    zoom: nextZoom,
  }
}

/**
 * コンテンツ全体がビューポート内に収まるズーム・中央配置を算出する
 */
export function computeFitViewport(
  viewportSize: Size2D,
  contentSize: Size2D,
  options?: {
    paddingRatio?: number
    minZoom?: number
    maxZoom?: number
  }
): ViewportState {
  const paddingRatio = options?.paddingRatio ?? CANVAS_ZOOM.FIT_PADDING_RATIO
  const minZoom = options?.minZoom ?? CANVAS_ZOOM.MIN
  const maxZoom = options?.maxZoom ?? CANVAS_ZOOM.EXPLICIT_FIT_MAX_ZOOM

  if (
    viewportSize.width <= 0 ||
    viewportSize.height <= 0 ||
    contentSize.width <= 0 ||
    contentSize.height <= 0
  ) {
    return { panX: 0, panY: 0, zoom: 1 }
  }

  const scaleX = (viewportSize.width * paddingRatio) / contentSize.width
  const scaleY = (viewportSize.height * paddingRatio) / contentSize.height
  const zoom = clampZoom(Math.min(scaleX, scaleY), minZoom, maxZoom)

  return {
    panX: (viewportSize.width - contentSize.width * zoom) / 2,
    panY: (viewportSize.height - contentSize.height * zoom) / 2,
    zoom,
  }
}

/**
 * クライアント座標をキー座標系（px、マージン除外）へ変換する
 */
export function clientToContentPoint(
  clientPoint: Point2D,
  svgOrigin: { left: number; top: number },
  viewport: ViewportState,
  marginPixels: number
): Point2D {
  const safeZoom = viewport.zoom > 0 && Number.isFinite(viewport.zoom) ? viewport.zoom : 1
  const rootX = clientPoint.x - svgOrigin.left
  const rootY = clientPoint.y - svgOrigin.top

  return {
    x: (rootX - viewport.panX) / safeZoom - marginPixels,
    y: (rootY - viewport.panY) / safeZoom - marginPixels,
  }
}
