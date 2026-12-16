<template>
  <div class="keyboard-canvas-container h-full flex flex-col min-h-0">
    <!-- 上部ツールバー -->
    <div class="flex flex-wrap gap-1.5 md:gap-2 items-center bg-gray-800 px-2 py-1.5 md:px-4 md:py-3 border-b border-gray-700 [&_button]:whitespace-nowrap shrink-0">
      <template v-if="!editorStore.layoutOptionPreview">
        <button
          @click="store.addKey()"
          :disabled="editorStore.layoutOptionPreview"
          class="min-h-[40px] md:min-h-0 px-2.5 md:px-4 py-1.5 md:py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors text-xs md:text-sm disabled:opacity-40 flex items-center gap-1.5"
          :title="t('common.addKey')"
          :aria-label="t('common.addKey')"
        >
          <i class="fa-solid fa-plus"></i>
          <span class="hidden md:inline">{{ t('common.addKey') }}</span>
        </button>
        <button
          @click="store.copySelectedKeys()"
          :disabled="store.selectedKeyIds.length === 0"
          :class="[
            'min-h-[40px] min-w-[40px] md:min-h-0 md:min-w-0 px-2.5 md:px-4 py-1.5 md:py-2 rounded transition-colors text-xs md:text-sm flex items-center justify-center gap-1.5',
            store.selectedKeyIds.length > 0
              ? 'bg-gray-600 hover:bg-gray-700 text-white'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          ]"
          :title="`${t('common.copy')} (Ctrl+C)`"
          :aria-label="t('common.copy')"
        >
          <i class="fa-solid fa-copy"></i>
          <span class="hidden md:inline">{{ t('common.copy') }}</span>
        </button>
        <button
          @click="store.pasteKeys()"
          :disabled="store.copiedKeys.length === 0"
          :class="[
            'min-h-[40px] min-w-[40px] md:min-h-0 md:min-w-0 px-2.5 md:px-4 py-1.5 md:py-2 rounded transition-colors text-xs md:text-sm flex items-center justify-center gap-1.5',
            store.copiedKeys.length > 0
              ? 'bg-gray-600 hover:bg-gray-700 text-white'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          ]"
          :title="`${t('common.paste')} (Ctrl+V)`"
          :aria-label="t('common.paste')"
        >
          <i class="fa-solid fa-paste"></i>
          <span class="hidden md:inline">{{ t('common.paste') }}</span>
        </button>
        <button
          @click="store.deleteSelectedKeys()"
          :disabled="store.selectedKeyIds.length === 0"
          :class="[
            'min-h-[40px] min-w-[40px] md:min-h-0 md:min-w-0 px-2.5 md:px-4 py-1.5 md:py-2 rounded transition-colors text-xs md:text-sm flex items-center justify-center gap-1.5',
            store.selectedKeyIds.length > 0
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          ]"
          :title="`${t('common.delete')} (Delete)`"
          :aria-label="t('common.delete')"
        >
          <i class="fa-solid fa-trash"></i>
          <span class="hidden md:inline">{{ t('common.delete') }}</span>
        </button>

        <div class="hidden md:block border-l border-gray-600 h-8 mx-2"></div>

        <button
          @click="store.undo()"
          :disabled="!store.canUndo || editorStore.layoutOptionPreview"
          :class="[
            'min-h-[40px] min-w-[40px] md:min-h-0 md:min-w-0 px-2.5 md:px-4 py-1.5 md:py-2 rounded transition-colors text-xs md:text-sm flex items-center justify-center gap-1.5',
            store.canUndo
              ? 'bg-gray-600 hover:bg-gray-700 text-white'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          ]"
          :title="`${t('common.undo')} (Ctrl+Z)`"
          :aria-label="t('common.undo')"
        >
          <i class="fa-solid fa-rotate-left"></i>
          <span class="hidden md:inline">{{ t('common.undo') }}</span>
        </button>
        <button
          @click="store.redo()"
          :disabled="!store.canRedo || editorStore.layoutOptionPreview"
          :class="[
            'min-h-[40px] min-w-[40px] md:min-h-0 md:min-w-0 px-2.5 md:px-4 py-1.5 md:py-2 rounded transition-colors text-xs md:text-sm flex items-center justify-center gap-1.5',
            store.canRedo
              ? 'bg-gray-600 hover:bg-gray-700 text-white'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          ]"
          :title="`${t('common.redo')} (Ctrl+Y)`"
          :aria-label="t('common.redo')"
        >
          <i class="fa-solid fa-rotate-right"></i>
          <span class="hidden md:inline">{{ t('common.redo') }}</span>
        </button>
      </template>

      <div class="flex-1"></div>

      <!-- モバイル用レイヤーインジケーター（クリックで下部パネルのレイヤータブを開く） -->
      <button
        type="button"
        @click="editorStore.setMobilePanelTab('layer')"
        class="md:hidden min-h-[40px] px-2.5 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded text-xs font-semibold flex items-center gap-1"
        :title="t('sidebar.layerTab')"
      >
        <i class="fa-solid fa-layer-group"></i>
        <span>{{ t('canvas.layerShort', { layer: store.currentLayer }) }}</span>
      </button>

      <!-- 撮影モードボタン -->
      <button
        @click="showScreenshotDialog = true"
        class="min-h-[40px] min-w-[40px] md:min-h-0 md:min-w-0 px-2.5 md:px-4 py-1.5 md:py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors text-xs md:text-sm flex items-center justify-center"
        :title="t('canvas.screenshotMode')"
        :aria-label="t('canvas.screenshotMode')"
      >
        <i class="fa-solid fa-camera"></i>
      </button>

      <!-- 表示モード切り替え -->
      <div class="flex gap-1 bg-gray-700 rounded p-1">
        <button
          @click="setDisplayMode('legend')"
          :class="[
            'min-h-[34px] md:min-h-0 px-2.5 md:px-3 py-1 rounded text-xs md:text-sm transition-colors',
            store.displayMode === 'legend'
              ? 'bg-blue-600 text-white'
              : 'bg-transparent text-gray-300 hover:text-white'
          ]"
        >
          {{ t('canvas.legend') }}
        </button>
        <button
          @click="setDisplayMode('matrix')"
          :class="[
            'min-h-[34px] md:min-h-0 px-2.5 md:px-3 py-1 rounded text-xs md:text-sm transition-colors',
            store.displayMode === 'matrix'
              ? 'bg-blue-600 text-white'
              : 'bg-transparent text-gray-300 hover:text-white'
          ]"
        >
          {{ t('canvas.matrixKeycode') }}
        </button>
      </div>
    </div>

    <!-- レイヤー選択行（PC表示のみ、スマホは下部パネルのレイヤータブを使用） -->
    <div class="hidden md:flex gap-2 items-center bg-gray-900 px-4 py-3 shrink-0">
      <span class="text-sm text-gray-400">{{ t('canvas.layer') }}</span>

      <!-- レイヤーボタン（0, 1, 2, ...） -->
      <div class="flex gap-1 flex-wrap">
        <button
          v-for="layer in store.layout.layerCount"
          :key="layer - 1"
          @click="store.setCurrentLayer(layer - 1)"
          :class="[
            'px-3 py-1 rounded text-sm transition-colors',
            store.currentLayer === layer - 1
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          ]"
        >
          {{ layer - 1 }}
        </button>
      </div>

      <template v-if="!editorStore.layoutOptionPreview">
        <div class="border-l border-gray-600 h-8 mx-2"></div>

        <!-- レイヤー数調整ボタン -->
        <button
          @click="handleDecrementLayer"
          :disabled="store.layout.layerCount <= 1 || editorStore.layoutOptionPreview"
          :class="[
            'px-3 py-1 rounded text-sm font-semibold transition-colors',
            store.layout.layerCount > 1
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          ]"
          :title="t('canvas.deleteLayer')"
        >
          -
        </button>
        <button
          @click="store.incrementLayerCount()"
          :disabled="store.layout.layerCount >= 16 || editorStore.layoutOptionPreview"
          :class="[
            'px-3 py-1 rounded text-sm font-semibold transition-colors',
            store.layout.layerCount < 16
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          ]"
          :title="t('canvas.addLayer')"
        >
          +
        </button>
      </template>
    </div>

    <LayoutOptionsPreview
      v-if="editorStore.layoutOptionPreview && editorStore.layoutOptionPreviewMode === 'compare'"
      class="flex-1 min-h-0 overflow-auto"
    />
    <div
      v-else
      ref="containerRef"
      :class="[
        'relative flex-1 min-h-0 bg-gray-900 overflow-hidden border border-gray-700 rounded-lg m-2 md:m-4 touch-none select-none',
        canvasCursorClass
      ]"
      tabindex="0"
      @pointerdown="handlePointerDown"
      @pointermove="handlePointerMove"
      @pointerup="handlePointerUp"
      @pointercancel="handlePointerCancel"
      @wheel="handleWheel"
    >
      <svg
        ref="svgRef"
        class="w-full h-full block keyboard-svg"
      >
        <!-- ズーム・パン変換グループ -->
        <g :transform="`translate(${viewport.panX}, ${viewport.panY}) scale(${viewport.zoom})`">
          <!-- コンテンツグループ（マージン分オフセット） -->
          <g :transform="`translate(${marginPixels}, ${marginPixels})`">
            <!-- グリッド線（0.25u単位） -->
            <g class="grid" opacity="0.2">
              <line
                v-for="i in Math.ceil((gridWidth - margin * 2) / gridSize)"
                :key="`v-${i}`"
                :x1="i * gridSize * keyUnit"
                :y1="0"
                :x2="i * gridSize * keyUnit"
                :y2="(gridHeight - margin * 2) * keyUnit"
                stroke="#666"
                stroke-width="0.5"
              />
              <line
                v-for="i in Math.ceil((gridHeight - margin * 2) / gridSize)"
                :key="`h-${i}`"
                :x1="0"
                :y1="i * gridSize * keyUnit"
                :x2="(gridWidth - margin * 2) * keyUnit"
                :y2="i * gridSize * keyUnit"
                stroke="#666"
                stroke-width="0.5"
              />
            </g>

            <!-- キーの描画 -->
            <g
              v-for="key in editorStore.renderedKeys"
              :key="key.id"
              :data-key-id="key.id"
              :data-editable="editorStore.editableKeyIds.has(key.id)"
              :opacity="editorStore.layoutOptionPreview || editorStore.editableKeyIds.has(key.id) ? 1 : key.layoutOption ? 0.25 : 0.65"
              :pointer-events="editorStore.editableKeyIds.has(key.id) ? 'auto' : 'none'"
              :class="interactionMode === 'select' && editorStore.editableKeyIds.has(key.id) ? 'cursor-pointer' : ''"
            >
              <KeyComponent :key-data="key" :is-selected="store.selectedKeyIds.includes(key.id)" />
            </g>

            <!-- 共通の回転中心（キー選択・撮影画像には干渉しない） -->
            <g
              :transform="`translate(${layoutStore.rotationCenter.x * keyUnit}, ${layoutStore.rotationCenter.y * keyUnit})`"
              stroke="#f59e0b"
              fill="none"
              pointer-events="none"
              aria-hidden="true"
            >
              <circle :r="rotationCenterMarkerSize / 2" />
              <path :d="`M ${-rotationCenterMarkerSize} 0 H ${rotationCenterMarkerSize} M 0 ${-rotationCenterMarkerSize} V ${rotationCenterMarkerSize}`" />
            </g>
          </g>

          <!-- ドラッグ選択の矩形（マージン分オフセット） -->
          <rect
            v-if="selectionRect"
            :x="selectionRect.x + marginPixels"
            :y="selectionRect.y + marginPixels"
            :width="selectionRect.width"
            :height="selectionRect.height"
            fill="rgba(59, 130, 246, 0.2)"
            stroke="rgb(59, 130, 246)"
            :stroke-width="2 / viewport.zoom"
            pointer-events="none"
          />
        </g>
      </svg>

      <!-- 左下：選択モード / キャンバス移動モード切替 -->
      <div
        data-canvas-overlay
        role="group"
        :aria-label="t('canvas.selectMode')"
        class="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 z-10 flex bg-gray-800/90 backdrop-blur-sm border border-gray-600 rounded-lg p-1 shadow-lg gap-1"
        @pointerdown.stop
        @pointermove.stop
        @pointerup.stop
        @wheel.stop
      >
        <button
          type="button"
          @click="interactionMode = 'select'"
          :aria-pressed="interactionMode === 'select'"
          :title="t('canvas.selectMode')"
          :class="[
            'min-h-[40px] md:min-h-[34px] px-2.5 sm:px-3 py-1 rounded text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors',
            interactionMode === 'select'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:text-white hover:bg-gray-700'
          ]"
        >
          <i class="fa-solid fa-arrow-pointer"></i>
          <span>{{ t('canvas.selectModeShort') }}</span>
        </button>
        <button
          type="button"
          @click="interactionMode = 'pan'"
          :aria-pressed="interactionMode === 'pan'"
          :title="t('canvas.panMode')"
          :class="[
            'min-h-[40px] md:min-h-[34px] px-2.5 sm:px-3 py-1 rounded text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors',
            interactionMode === 'pan'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:text-white hover:bg-gray-700'
          ]"
        >
          <i class="fa-solid fa-hand"></i>
          <span>{{ t('canvas.panModeShort') }}</span>
        </button>
      </div>

      <!-- 右下：ズーム（+ / - / Fit）コントロール -->
      <div
        data-canvas-overlay
        class="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 z-10 flex items-center bg-gray-800/90 backdrop-blur-sm border border-gray-600 rounded-lg p-1 shadow-lg gap-1"
        @pointerdown.stop
        @pointermove.stop
        @pointerup.stop
        @wheel.stop
      >
        <button
          type="button"
          @click="zoomOut"
          :disabled="!canZoomOut"
          :title="t('canvas.zoomOut')"
          :aria-label="t('canvas.zoomOut')"
          class="min-h-[40px] min-w-[40px] md:min-h-[34px] md:min-w-[34px] px-2 rounded text-sm font-bold text-gray-200 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          -
        </button>
        <span class="hidden sm:inline text-xs font-mono text-gray-300 px-1.5 min-w-[3.2rem] text-center select-none">
          {{ Math.round(viewport.zoom * 100) }}%
        </span>
        <button
          type="button"
          @click="zoomIn"
          :disabled="!canZoomIn"
          :title="t('canvas.zoomIn')"
          :aria-label="t('canvas.zoomIn')"
          class="min-h-[40px] min-w-[40px] md:min-h-[34px] md:min-w-[34px] px-2 rounded text-sm font-bold text-gray-200 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          +
        </button>
        <div class="border-l border-gray-600 h-5 mx-0.5"></div>
        <button
          type="button"
          @click="fitCanvas()"
          :title="t('canvas.fitView')"
          class="min-h-[40px] md:min-h-[34px] px-2.5 rounded text-xs sm:text-sm font-medium text-gray-200 hover:bg-gray-700 flex items-center justify-center transition-colors"
        >
          Fit
        </button>
      </div>
    </div>

    <!-- スマホ用：選択キーの0.25u移動＆削除クイックバー -->
    <div
      v-if="store.selectedKeyIds.length > 0 && !editorStore.layoutOptionPreview"
      class="md:hidden flex items-center justify-between gap-2 px-2 sm:px-3 py-1.5 bg-gray-800 border-t border-gray-700 shrink-0"
    >
      <div class="flex items-center gap-1">
        <button
          type="button"
          @click="moveSelection(-moveStep, 0)"
          :aria-label="t('canvas.moveLeft')"
          :title="t('canvas.moveLeft')"
          class="min-h-[40px] min-w-[40px] bg-gray-700 active:bg-gray-600 text-white rounded flex items-center justify-center"
        >
          <i class="fa-solid fa-arrow-left"></i>
        </button>
        <button
          type="button"
          @click="moveSelection(0, -moveStep)"
          :aria-label="t('canvas.moveUp')"
          :title="t('canvas.moveUp')"
          class="min-h-[40px] min-w-[40px] bg-gray-700 active:bg-gray-600 text-white rounded flex items-center justify-center"
        >
          <i class="fa-solid fa-arrow-up"></i>
        </button>
        <button
          type="button"
          @click="moveSelection(0, moveStep)"
          :aria-label="t('canvas.moveDown')"
          :title="t('canvas.moveDown')"
          class="min-h-[40px] min-w-[40px] bg-gray-700 active:bg-gray-600 text-white rounded flex items-center justify-center"
        >
          <i class="fa-solid fa-arrow-down"></i>
        </button>
        <button
          type="button"
          @click="moveSelection(moveStep, 0)"
          :aria-label="t('canvas.moveRight')"
          :title="t('canvas.moveRight')"
          class="min-h-[40px] min-w-[40px] bg-gray-700 active:bg-gray-600 text-white rounded flex items-center justify-center"
        >
          <i class="fa-solid fa-arrow-right"></i>
        </button>
        <span class="text-xs text-gray-400 ml-1 whitespace-nowrap">{{ moveStep }}u</span>
      </div>

      <div class="flex items-center gap-1.5">
        <span class="hidden sm:inline text-xs text-gray-400 whitespace-nowrap">
          {{ t('canvas.selectedCount', { count: store.selectedKeyIds.length }) }}
        </span>
        <button
          type="button"
          @click="store.deleteSelectedKeys()"
          :aria-label="t('common.delete')"
          class="min-h-[40px] px-3 bg-red-600 active:bg-red-700 text-white rounded text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
        >
          <i class="fa-solid fa-trash"></i>
          <span>{{ t('common.delete') }}</span>
        </button>
      </div>
    </div>

    <!-- 撮影モードダイアログ -->
    <ScreenshotDialog
      :is-open="showScreenshotDialog"
      @close="showScreenshotDialog = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useKeyboardStore, type DisplayMode } from '../stores/keyboard'
import { useLayoutStore } from '../stores/layout'
import { useEditorStore } from '../stores/editor'
import { APP_CONFIG } from '../constants/app-config'
import { RENDERING } from '../constants/rendering'
import {
  DRAG_ACTIVATION_THRESHOLD_PX,
  TOUCH_DRAG_ACTIVATION_THRESHOLD_PX,
  useDragSelection
} from '../composables/useDragSelection'
import { beginKeyPress, resolveKeyPress, type KeyPressSession } from '../utils/mouse-selection'
import {
  CANVAS_ZOOM,
  applyPinchGesture,
  computeFitViewport,
  zoomAtPoint,
  type Point2D,
  type Size2D,
  type ViewportState
} from '../utils/canvas-viewport'
import KeyComponent from './KeyComponent.vue'
import ScreenshotDialog from './ScreenshotDialog.vue'
import LayoutOptionsPreview from './LayoutOptionsPreview.vue'

type CanvasInteractionMode = 'select' | 'pan'

interface ActivePointer {
  clientX: number
  clientY: number
  pointerType: string
}

interface PinchState {
  prevMidpoint: Point2D
  prevDistance: number
}

const { t } = useI18n()
const store = useKeyboardStore()
const layoutStore = useLayoutStore()
const editorStore = useEditorStore()

const containerRef = ref<HTMLElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)
const showScreenshotDialog = ref(false)
const interactionMode = ref<CanvasInteractionMode>('select')

// 定数
const keyUnit = RENDERING.KEY_UNIT
const gridSize = RENDERING.GRID_SIZE
const margin = RENDERING.GRID_SIZE
const rotationCenterMarkerSize = RENDERING.ROTATION_CENTER_MARKER_SIZE
const moveStep = APP_CONFIG.MOVE_STEP

// ビューポート（ズーム・パン）状態
const viewport = ref<ViewportState>({ panX: 0, panY: 0, zoom: 1 })
const viewportSize = ref<Size2D>({ width: 0, height: 0 })
const hasInitializedViewport = ref(false)

// ポインター追跡状態
const activePointers = new Map<number, ActivePointer>()
const panPointerId = ref<number | null>(null)
const lastPanClient = ref<Point2D>({ x: 0, y: 0 })
const pinchState = ref<PinchState | null>(null)
const didPinchOrPanInGesture = ref(false)
const isSelectionPointerActive = ref(false)

// ドラッグ選択機能
const {
  selectionRect,
  handleMouseDown: onDragStart,
  handleMouseMove: onDragMove,
  handleMouseUp: onDragEnd,
  resetDrag
} = useDragSelection()

// SVGのサイズを計算（マージンを含む）
const gridWidth = computed(() => {
  const maxX = Math.max(...store.keys.map(k => k.x + k.width), layoutStore.rotationCenter.x, 10)
  return maxX + margin * 2 // 左右のマージン
})

const gridHeight = computed(() => {
  const maxY = Math.max(...store.keys.map(k => k.y + k.height), layoutStore.rotationCenter.y, 6)
  return maxY + margin * 2 // 上下のマージン
})

const svgWidth = computed(() => gridWidth.value * keyUnit)
const svgHeight = computed(() => gridHeight.value * keyUnit)
const marginPixels = computed(() => margin * keyUnit)

const canZoomIn = computed(() => viewport.value.zoom < CANVAS_ZOOM.MAX - 0.001)
const canZoomOut = computed(() => viewport.value.zoom > CANVAS_ZOOM.MIN + 0.001)

const canvasCursorClass = computed(() => {
  if (panPointerId.value !== null) return 'cursor-grabbing'
  if (interactionMode.value === 'pan') return 'cursor-grab'
  return 'cursor-default'
})

// キーのポインターダウンで開始した選択セッション（ポインターアップで確定する）
const pendingKeyPress = ref<KeyPressSession | null>(null)

// ResizeObserver でビューポートサイズを追跡し、初回描画時に全体表示へ合わせる
watch(containerRef, (el, _prev, onCleanup) => {
  if (!el) return

  const updateSize = () => {
    const rect = el.getBoundingClientRect()
    viewportSize.value = { width: rect.width, height: rect.height }
    if (!hasInitializedViewport.value && rect.width > 0 && rect.height > 0) {
      hasInitializedViewport.value = true
      fitCanvas(CANVAS_ZOOM.AUTO_FIT_MAX_ZOOM)
    }
  }

  updateSize()
  const observer = new ResizeObserver(updateSize)
  observer.observe(el)
  onCleanup(() => observer.disconnect())
})

// レイアウト新規作成・読み込み時にビューポートをフィットさせる
watch(() => editorStore.canvasResetCounter, () => {
  nextTick(() => {
    if (viewportSize.value.width > 0 && viewportSize.value.height > 0) {
      fitCanvas(CANVAS_ZOOM.AUTO_FIT_MAX_ZOOM)
    }
  })
})

function setDisplayMode(mode: DisplayMode) {
  if (store.displayMode !== mode) {
    store.toggleDisplayMode()
  }
}

function moveSelection(dx: number, dy: number) {
  store.moveSelectedKeys(dx, dy)
}

function getViewportCenter(): Point2D {
  const rect = containerRef.value?.getBoundingClientRect()
  if (!rect) return { x: 0, y: 0 }
  return { x: rect.width / 2, y: rect.height / 2 }
}

function zoomByFactor(factor: number, anchor: Point2D = getViewportCenter()) {
  viewport.value = zoomAtPoint(viewport.value, anchor, viewport.value.zoom * factor)
}

function zoomIn() {
  zoomByFactor(CANVAS_ZOOM.STEP_FACTOR)
}

function zoomOut() {
  zoomByFactor(1 / CANVAS_ZOOM.STEP_FACTOR)
}

function fitCanvas(maxZoom: number = CANVAS_ZOOM.EXPLICIT_FIT_MAX_ZOOM) {
  const rect = containerRef.value?.getBoundingClientRect()
  const size: Size2D = rect && rect.width > 0 && rect.height > 0
    ? { width: rect.width, height: rect.height }
    : viewportSize.value

  viewport.value = computeFitViewport(
    size,
    { width: svgWidth.value, height: svgHeight.value },
    { maxZoom }
  )
}

function getLocalPoint(clientX: number, clientY: number): Point2D {
  const rect = containerRef.value?.getBoundingClientRect()
  if (!rect) return { x: clientX, y: clientY }
  return { x: clientX - rect.left, y: clientY - rect.top }
}

function getTwoPointerMetrics(): { midpoint: Point2D; distance: number } | null {
  if (activePointers.size < 2) return null
  const [first, second] = Array.from(activePointers.values())
  const p1 = getLocalPoint(first.clientX, first.clientY)
  const p2 = getLocalPoint(second.clientX, second.clientY)
  return {
    midpoint: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
    distance: Math.hypot(p2.x - p1.x, p2.y - p1.y)
  }
}

function cancelSelectionInteraction() {
  pendingKeyPress.value = null
  isSelectionPointerActive.value = false
  resetDrag()
}

function resolveEditableKeyId(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  const keyGroup = target.closest('[data-key-id]')
  const keyId = keyGroup?.getAttribute('data-key-id') ?? null
  if (!keyId || !editorStore.editableKeyIds.has(keyId)) return null
  return keyId
}

function handlePointerDown(event: PointerEvent) {
  if ((event.target as Element | null)?.closest('[data-canvas-overlay]')) return
  if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 1) return

  activePointers.set(event.pointerId, {
    clientX: event.clientX,
    clientY: event.clientY,
    pointerType: event.pointerType
  })

  try {
    containerRef.value?.setPointerCapture(event.pointerId)
  } catch {
    // 一部環境でcapture失敗時は無視
  }

  // 2本指以上のタッチでピンチズーム＋パン開始（選択・単指パンは中断）
  if (activePointers.size >= 2) {
    cancelSelectionInteraction()
    panPointerId.value = null
    didPinchOrPanInGesture.value = true
    const metrics = getTwoPointerMetrics()
    if (metrics) {
      pinchState.value = {
        prevMidpoint: metrics.midpoint,
        prevDistance: metrics.distance
      }
    }
    return
  }

  // 2本指操作の残り指が残っている間は誤選択を防ぐ
  if (didPinchOrPanInGesture.value) return

  const shouldPan =
    (event.pointerType === 'mouse' && event.button === 1) ||
    (interactionMode.value === 'pan' && (event.pointerType !== 'mouse' || event.button === 0))

  if (shouldPan) {
    panPointerId.value = event.pointerId
    lastPanClient.value = { x: event.clientX, y: event.clientY }
    return
  }

  if (editorStore.layoutOptionPreview) return

  // 選択モード：キー押下またはキャンバス矩形選択を開始
  const keyId = resolveEditableKeyId(event.target)
  if (keyId) {
    const session = beginKeyPress(store.selectedKeyIds, keyId, event.shiftKey)
    pendingKeyPress.value = session
    if (session.immediateSelectedIds) {
      store.selectMultipleKeys(session.immediateSelectedIds)
    }
  } else {
    pendingKeyPress.value = null
  }

  isSelectionPointerActive.value = true
  const threshold = event.pointerType === 'touch'
    ? TOUCH_DRAG_ACTIVATION_THRESHOLD_PX
    : DRAG_ACTIVATION_THRESHOLD_PX
  onDragStart(event, marginPixels.value, viewport.value, svgRef.value, threshold)
}

function handlePointerMove(event: PointerEvent) {
  if (!activePointers.has(event.pointerId)) return

  activePointers.set(event.pointerId, {
    clientX: event.clientX,
    clientY: event.clientY,
    pointerType: event.pointerType
  })

  // ピンチズーム＋パン
  if (activePointers.size >= 2) {
    const metrics = getTwoPointerMetrics()
    if (metrics && pinchState.value) {
      viewport.value = applyPinchGesture(
        viewport.value,
        pinchState.value.prevMidpoint,
        pinchState.value.prevDistance,
        metrics.midpoint,
        metrics.distance
      )
      pinchState.value = {
        prevMidpoint: metrics.midpoint,
        prevDistance: metrics.distance
      }
    }
    return
  }

  // 単指/マウスパン
  if (panPointerId.value === event.pointerId) {
    const dx = event.clientX - lastPanClient.value.x
    const dy = event.clientY - lastPanClient.value.y
    if (Math.hypot(dx, dy) > 2) {
      didPinchOrPanInGesture.value = true
    }
    viewport.value = {
      ...viewport.value,
      panX: viewport.value.panX + dx,
      panY: viewport.value.panY + dy
    }
    lastPanClient.value = { x: event.clientX, y: event.clientY }
    return
  }

  // 矩形選択ドラッグ更新
  if (isSelectionPointerActive.value) {
    onDragMove(event, marginPixels.value, viewport.value, svgRef.value)
  }
}

function finishSelectionPointer() {
  if (!isSelectionPointerActive.value) return
  isSelectionPointerActive.value = false

  const keyBounds = editorStore.editableKeys.map(key => ({
    id: key.id,
    x: key.x,
    y: key.y,
    width: key.width,
    height: key.height
  }))

  const { selectedIds, dragged } = onDragEnd(keyBounds)
  const session = pendingKeyPress.value
  pendingKeyPress.value = null

  if (session) {
    const resolution = resolveKeyPress(session, dragged, selectedIds)
    switch (resolution.type) {
      case 'marquee':
        store.selectMultipleKeys(resolution.selectedIds)
        break
      case 'toggle':
        store.toggleKeySelection(resolution.keyId)
        break
      case 'collapse':
        store.selectKey(resolution.keyId)
        break
      case 'keep':
        break
    }
    return
  }

  if (dragged) {
    store.selectMultipleKeys(selectedIds)
  } else {
    store.clearSelection()
  }
}

function releasePointer(event: PointerEvent, isCancel: boolean) {
  activePointers.delete(event.pointerId)

  if (panPointerId.value === event.pointerId) {
    panPointerId.value = null
  }

  if (activePointers.size < 2) {
    pinchState.value = null
  }

  if (!isCancel && !didPinchOrPanInGesture.value) {
    finishSelectionPointer()
  } else {
    cancelSelectionInteraction()
  }

  if (activePointers.size === 0) {
    didPinchOrPanInGesture.value = false
  }
}

function handlePointerUp(event: PointerEvent) {
  releasePointer(event, false)
}

function handlePointerCancel(event: PointerEvent) {
  releasePointer(event, true)
}

function handleWheel(event: WheelEvent) {
  event.preventDefault()

  if (event.ctrlKey || event.metaKey) {
    const anchor = getLocalPoint(event.clientX, event.clientY)
    const zoomFactor = Math.exp(-event.deltaY * 0.005)
    viewport.value = zoomAtPoint(viewport.value, anchor, viewport.value.zoom * zoomFactor)
    return
  }

  const dx = event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX
  const dy = event.shiftKey && event.deltaX === 0 ? 0 : event.deltaY
  viewport.value = {
    ...viewport.value,
    panX: viewport.value.panX - dx,
    panY: viewport.value.panY - dy
  }
}

// レイヤー削除の確認ダイアログ
function handleDecrementLayer() {
  if (store.layout.layerCount <= 1) return

  store.decrementLayerCount(store.currentLayer)
}
</script>

<style scoped>
.keyboard-canvas-container {
  @apply w-full h-full;
}

.keyboard-svg {
  @apply select-none;
}
</style>
