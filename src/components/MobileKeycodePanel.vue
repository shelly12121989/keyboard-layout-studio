<template>
  <div class="p-4 space-y-4">
    <div class="flex items-center justify-between text-xs text-gray-400 border-b border-gray-700 pb-2">
      <span>{{ t('propertyPanel.currentLayerLabel', { layer: store.currentLayer }) }}</span>
      <button
        type="button"
        @click="editorStore.setMobilePanelTab('layer')"
        class="text-blue-400 hover:text-blue-300 py-1 px-2 rounded bg-gray-700/60"
      >
        {{ t('sidebar.layerTab') }}
      </button>
    </div>

    <div v-if="store.selectedKeyIds.length === 0" class="text-sm text-gray-400 py-2">
      {{ t('propertyPanel.selectKeyToEdit') }}
    </div>

    <div v-else-if="store.selectedKeyIds.length > 1" class="text-gray-400 space-y-2">
      <p class="text-sm">{{ t('propertyPanel.keysSelected', { count: store.selectedKeyIds.length }) }}</p>
      <p class="text-xs text-gray-500">{{ t('propertyPanel.multiSelectInfo') }}</p>
    </div>

    <div v-else-if="store.selectedKey" class="space-y-3">
      <div class="flex gap-2">
        <KeycodeSuggest
          ref="keycodeSuggestRef"
          class="flex-1"
          :model-value="currentKeycode"
          @update:model-value="onKeycodeInput"
          @select="onKeycodeSelect"
          @enter="onKeycodeEnter"
          :placeholder="t('propertyPanel.keycodePlaceholder')"
          input-class="w-full min-h-[44px] px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 text-sm font-mono"
        />
        <button
          type="button"
          @click="showKeycodeDialog = true"
          class="min-h-[44px] min-w-[44px] px-3 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors flex items-center justify-center"
          :title="t('propertyPanel.selectKeycode')"
          :aria-label="t('propertyPanel.selectKeycode')"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </div>

      <div v-if="currentKeycode" class="text-xs text-gray-300 bg-gray-900/60 rounded px-3 py-2">
        {{ getKeycodeLabel(currentKeycode) }}
      </div>

      <div class="flex gap-2 pt-1">
        <button
          type="button"
          @click="onKeycodeSelect('')"
          class="min-h-[44px] px-3 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded text-sm font-medium transition-colors"
        >
          {{ t('common.clear') }}
        </button>
        <button
          type="button"
          @click="store.selectNextKey()"
          class="flex-1 min-h-[44px] px-3 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition-colors flex items-center justify-center gap-1.5"
        >
          <span>{{ t('propertyPanel.nextKey') }}</span>
          <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    </div>

    <KeycodePickerDialog
      v-model="showKeycodeDialog"
      @select="onKeycodeSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useKeyboardStore } from '../stores/keyboard'
import { useEditorStore } from '../stores/editor'
import { getKeycodeLabel } from '../data/keycodes'
import { getKeycodeFieldUpdate } from '../composables/useKeyPropertyFields'
import KeycodeSuggest from './KeycodeSuggest.vue'
import KeycodePickerDialog from './KeycodePickerDialog.vue'

const { t } = useI18n()
const store = useKeyboardStore()
const editorStore = useEditorStore()
const showKeycodeDialog = ref(false)
const keycodeSuggestRef = ref<InstanceType<typeof KeycodeSuggest> | null>(null)

const currentKeycode = computed(() => {
  return store.selectedKey?.keycodes?.[store.currentLayer] || ''
})

function onKeycodeInput(value: string) {
  if (!store.selectedKey) return
  const update = getKeycodeFieldUpdate(store.selectedKey.keycodes, store.currentLayer, value)
  store.updateKey(store.selectedKey.id, update)
}

function onKeycodeSelect(keycode: string) {
  if (!store.selectedKey) return
  const update = getKeycodeFieldUpdate(store.selectedKey.keycodes, store.currentLayer, keycode)
  store.updateKey(store.selectedKey.id, update)
}

function onKeycodeEnter() {
  store.selectNextKey()
}
</script>
