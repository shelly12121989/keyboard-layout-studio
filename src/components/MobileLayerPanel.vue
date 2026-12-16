<template>
  <div class="p-4 space-y-4">
    <div>
      <h3 class="text-sm font-semibold text-gray-300 mb-2">{{ t('canvas.layer') }}</h3>
      <div class="grid grid-cols-4 sm:grid-cols-6 gap-2">
        <button
          v-for="layer in store.layout.layerCount"
          :key="layer - 1"
          type="button"
          @click="store.setCurrentLayer(layer - 1)"
          :class="[
            'min-h-[44px] rounded text-sm font-medium transition-colors',
            store.currentLayer === layer - 1
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          ]"
        >
          {{ layer - 1 }}
        </button>
      </div>
    </div>

    <div v-if="!editorStore.layoutOptionPreview" class="flex gap-2">
      <button
        type="button"
        @click="handleDecrementLayer"
        :disabled="store.layout.layerCount <= 1"
        :class="[
          'flex-1 min-h-[44px] px-3 rounded text-sm font-semibold transition-colors flex items-center justify-center gap-1.5',
          store.layout.layerCount > 1
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
        ]"
      >
        <i class="fa-solid fa-minus"></i>
        <span>{{ t('canvas.deleteLayer') }}</span>
      </button>
      <button
        type="button"
        @click="store.incrementLayerCount()"
        :disabled="store.layout.layerCount >= 16"
        :class="[
          'flex-1 min-h-[44px] px-3 rounded text-sm font-semibold transition-colors flex items-center justify-center gap-1.5',
          store.layout.layerCount < 16
            ? 'bg-green-600 text-white hover:bg-green-700'
            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
        ]"
      >
        <i class="fa-solid fa-plus"></i>
        <span>{{ t('canvas.addLayer') }}</span>
      </button>
    </div>

    <div class="border-t border-gray-700 pt-3">
      <div class="flex gap-1 bg-gray-900 rounded p-1">
        <button
          type="button"
          @click="setDisplayMode('legend')"
          :class="[
            'flex-1 min-h-[44px] px-3 rounded text-sm transition-colors',
            store.displayMode === 'legend'
              ? 'bg-blue-600 text-white font-medium'
              : 'bg-transparent text-gray-300 hover:text-white'
          ]"
        >
          {{ t('canvas.legend') }}
        </button>
        <button
          type="button"
          @click="setDisplayMode('matrix')"
          :class="[
            'flex-1 min-h-[44px] px-3 rounded text-sm transition-colors',
            store.displayMode === 'matrix'
              ? 'bg-blue-600 text-white font-medium'
              : 'bg-transparent text-gray-300 hover:text-white'
          ]"
        >
          {{ t('canvas.matrixKeycode') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useKeyboardStore, type DisplayMode } from '../stores/keyboard'
import { useEditorStore } from '../stores/editor'

const { t } = useI18n()
const store = useKeyboardStore()
const editorStore = useEditorStore()

function setDisplayMode(mode: DisplayMode) {
  if (store.displayMode !== mode) {
    store.toggleDisplayMode()
  }
}

function handleDecrementLayer() {
  if (store.layout.layerCount <= 1) return
  store.decrementLayerCount(store.currentLayer)
}
</script>
