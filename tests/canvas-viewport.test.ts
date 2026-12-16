import { describe, expect, it } from 'vitest'
import {
  CANVAS_ZOOM,
  applyPinchGesture,
  clampZoom,
  clientToContentPoint,
  computeFitViewport,
  zoomAtPoint
} from '../src/utils/canvas-viewport'

describe('キャンバスのズーム・パン計算（canvas-viewport）', () => {
  it('ズーム倍率を許可範囲にクランプする', () => {
    expect(clampZoom(0.05)).toBe(CANVAS_ZOOM.MIN)
    expect(clampZoom(10)).toBe(CANVAS_ZOOM.MAX)
    expect(clampZoom(1.5)).toBe(1.5)
    expect(clampZoom(Number.NaN)).toBe(1)
  })

  it('基準点を固定したままズームできる', () => {
    const initial = { panX: 20, panY: 40, zoom: 1 }
    const anchor = { x: 120, y: 140 }
    // anchor に対応するワールド座標は (100, 100)
    const zoomed = zoomAtPoint(initial, anchor, 2)

    expect(zoomed.zoom).toBe(2)
    // panX + zoom * 100 === anchor.x
    expect(zoomed.panX + zoomed.zoom * 100).toBeCloseTo(anchor.x)
    expect(zoomed.panY + zoomed.zoom * 100).toBeCloseTo(anchor.y)
  })

  it('2本指ピンチで拡大縮小と平行移動を同時に計算できる', () => {
    const initial = { panX: 0, panY: 0, zoom: 1 }
    // 中点 (100, 100) を (130, 120) に動かしつつ距離を2倍にする
    const result = applyPinchGesture(
      initial,
      { x: 100, y: 100 },
      100,
      { x: 130, y: 120 },
      200
    )

    expect(result.zoom).toBe(2)
    // 元のワールド座標 (100, 100) が新しい中点 (130, 120) に一致する
    expect(result.panX + result.zoom * 100).toBeCloseTo(130)
    expect(result.panY + result.zoom * 100).toBeCloseTo(120)
  })

  it('距離が0のときは平行移動のみ行う', () => {
    const initial = { panX: 10, panY: 20, zoom: 1.5 }
    const result = applyPinchGesture(
      initial,
      { x: 50, y: 50 },
      0,
      { x: 70, y: 80 },
      0
    )

    expect(result).toEqual({ panX: 30, panY: 50, zoom: 1.5 })
  })

  it('全体表示（Fit）でコンテンツがビューポートに収まり中央配置される', () => {
    const viewport = computeFitViewport(
      { width: 360, height: 300 },
      { width: 800, height: 400 }
    )

    const expectedZoom = (360 * CANVAS_ZOOM.FIT_PADDING_RATIO) / 800
    expect(viewport.zoom).toBeCloseTo(expectedZoom)
    expect(viewport.panX).toBeCloseTo((360 - 800 * expectedZoom) / 2)
    expect(viewport.panY).toBeCloseTo((300 - 400 * expectedZoom) / 2)
  })

  it('Fit時のmaxZoom上限が適用される', () => {
    const viewport = computeFitViewport(
      { width: 1000, height: 800 },
      { width: 200, height: 200 },
      { maxZoom: 1 }
    )

    expect(viewport.zoom).toBe(1)
    expect(viewport.panX).toBe(400)
    expect(viewport.panY).toBe(300)
  })

  it('クライアント座標をズーム・パン考慮でキー座標系へ変換できる', () => {
    const point = clientToContentPoint(
      { x: 250, y: 180 },
      { left: 50, top: 30 },
      { panX: 40, panY: 30, zoom: 2 },
      13.5
    )

    // root = (200, 150) -> (200 - 40) / 2 - 13.5 = 66.5, (150 - 30) / 2 - 13.5 = 46.5
    expect(point.x).toBeCloseTo(66.5)
    expect(point.y).toBeCloseTo(46.5)
  })
})
