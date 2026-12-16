<template>
  <aside
    :class="[
      'w-full md:w-80 flex-shrink-0 min-h-0 flex flex-col bg-gray-800 border-t md:border-t-0 md:border-l border-gray-700',
      editorStore.isMobilePanelOpen
        ? 'h-[40dvh] min-h-[210px] max-h-[420px] md:h-auto md:max-h-none md:min-h-0'
        : 'h-auto'
    ]"
  >
    <!-- タブヘッダー（スマホは横スクロール可能な4タブ＋折りたたみボタン、PCは2タブ） -->
    <div class="flex items-stretch shrink-0 border-b border-gray-700">
      <div
        role="tablist"
        :aria-label="t('sidebar.title')"
        class="flex-1 min-w-0 flex overflow-x-auto md:overflow-visible md:grid md:grid-cols-[1fr_1.6fr]"
      >
        <button
          :id="`${id}-properties-tab`"
          ref="propertiesTabRef"
          type="button"
          role="tab"
          :aria-selected="isTabActive('properties')"
          :aria-controls="`${id}-properties-panel`"
          :tabindex="editorStore.sidebarTab === 'properties' ? 0 : -1"
          :class="['tab shrink-0 md:shrink', isTabActive('properties') ? 'active' : 'inactive']"
          @click="selectTab('properties')"
          @keydown.left.prevent="focusTab('layoutOptions')"
          @keydown.right.prevent="focusTab('layoutOptions')"
          @keydown.home.prevent="focusTab('properties')"
          @keydown.end.prevent="focusTab('layoutOptions')"
        >
          {{ t('propertyPanel.properties') }}
        </button>

        <button
          :id="`${id}-keycode-tab`"
          type="button"
          role="tab"
          :aria-selected="isMobileTabActive('keycode')"
          :aria-controls="`${id}-keycode-panel`"
          :class="['tab shrink-0 md:hidden', isMobileTabActive('keycode') ? 'active' : 'inactive']"
          @click="selectMobileOnlyTab('keycode')"
        >
          {{ t('sidebar.keycodeTab') }}
        </button>

        <button
          :id="`${id}-layer-tab`"
          type="button"
          role="tab"
          :aria-selected="isMobileTabActive('layer')"
          :aria-controls="`${id}-layer-panel`"
          :class="['tab shrink-0 md:hidden', isMobileTabActive('layer') ? 'active' : 'inactive']"
          @click="selectMobileOnlyTab('layer')"
        >
          {{ t('sidebar.layerTab') }}
        </button>

        <button
          :id="`${id}-options-tab`"
          ref="optionsTabRef"
          type="button"
          role="tab"
          :aria-selected="isTabActive('layoutOptions')"
          :aria-controls="`${id}-options-panel`"
          :tabindex="editorStore.sidebarTab === 'layoutOptions' ? 0 : -1"
          :class="['tab shrink-0 md:shrink', isTabActive('layoutOptions') ? 'active' : 'inactive']"
          @click="selectTab('layoutOptions')"
          @keydown.left.prevent="focusTab('properties')"
          @keydown.right.prevent="focusTab('properties')"
          @keydown.home.prevent="focusTab('properties')"
          @keydown.end.prevent="focusTab('layoutOptions')"
        >
          <span class="md:hidden">{{ t('sidebar.optionsTabShort') }}</span>
          <span class="hidden md:inline">{{ t('layoutOptions.title') }}</span>
        </button>
      </div>

      <!-- スマホ用パネル折りたたみ・開閉ボタン -->
      <button
        type="button"
        @click="editorStore.toggleMobilePanelOpen()"
        :aria-expanded="editorStore.isMobilePanelOpen"
        :aria-label="editorStore.isMobilePanelOpen ? t('sidebar.collapsePanel') : t('sidebar.expandPanel')"
        :title="editorStore.isMobilePanelOpen ? t('sidebar.collapsePanel') : t('sidebar.expandPanel')"
        class="md:hidden min-h-[44px] min-w-[44px] px-3 flex items-center justify-center text-gray-300 hover:text-white hover:bg-gray-700/40 border-l border-gray-700 shrink-0 transition-colors"
      >
        <i :class="editorStore.isMobilePanelOpen ? 'fa-solid fa-chevron-down' : 'fa-solid fa-chevron-up'"></i>
      </button>
    </div>

    <!-- パネルコンテンツ（スマホで折りたたみ時はhidden、PCでは常時flex） -->
    <div :class="['flex-1 min-h-0 flex-col', editorStore.isMobilePanelOpen ? 'flex' : 'hidden md:flex']">
      <div
        v-show="editorStore.sidebarTab === 'properties'"
        :id="`${id}-properties-panel`"
        role="tabpanel"
        :aria-labelledby="`${id}-properties-tab`"
        :class="['flex-1 min-h-0 overflow-auto', editorStore.mobilePanelTab === 'properties' ? 'block' : 'hidden md:block']"
      >
        <div v-if="editorStore.layoutOptionPreview" class="p-4 space-y-3">
          <p class="text-sm text-gray-400">{{ t('sidebar.previewActive') }}</p>
          <button type="button" @click="editorStore.setLayoutOptionPreview(false)" class="min-h-[44px] md:min-h-0 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm">{{ t('sidebar.returnToEditing') }}</button>
        </div>
        <PropertyPanel v-show="!editorStore.layoutOptionPreview" active-tab="layout" />
      </div>

      <div
        v-show="editorStore.mobilePanelTab === 'keycode'"
        :id="`${id}-keycode-panel`"
        role="tabpanel"
        :aria-labelledby="`${id}-keycode-tab`"
        class="md:hidden flex-1 min-h-0 overflow-auto"
      >
        <div v-if="editorStore.layoutOptionPreview" class="p-4 space-y-3">
          <p class="text-sm text-gray-400">{{ t('sidebar.previewActive') }}</p>
          <button type="button" @click="editorStore.setLayoutOptionPreview(false)" class="min-h-[44px] px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm">{{ t('sidebar.returnToEditing') }}</button>
        </div>
        <MobileKeycodePanel v-show="!editorStore.layoutOptionPreview" />
      </div>

      <div
        v-show="editorStore.mobilePanelTab === 'layer'"
        :id="`${id}-layer-panel`"
        role="tabpanel"
        :aria-labelledby="`${id}-layer-tab`"
        class="md:hidden flex-1 min-h-0 overflow-auto"
      >
        <MobileLayerPanel />
      </div>

      <div
        v-show="editorStore.sidebarTab === 'layoutOptions'"
        :id="`${id}-options-panel`"
        role="tabpanel"
        :aria-labelledby="`${id}-options-tab`"
        :class="['flex-1 min-h-0 overflow-auto', editorStore.mobilePanelTab === 'layoutOptions' ? 'block' : 'hidden md:block']"
      >
        <LayoutOptionsPanel />
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import type { SidebarTabType } from '../stores/editor'
import { useEditorStore } from '../stores/editor'
import PropertyPanel from './PropertyPanel.vue'
import LayoutOptionsPanel from './LayoutOptionsPanel.vue'
import MobileKeycodePanel from './MobileKeycodePanel.vue'
import MobileLayerPanel from './MobileLayerPanel.vue'

const { t } = useI18n()
const editorStore = useEditorStore()
const id = useId()
const propertiesTabRef = ref<HTMLButtonElement | null>(null)
const optionsTabRef = ref<HTMLButtonElement | null>(null)

function isTabActive(tab: SidebarTabType): boolean {
  return editorStore.mobilePanelTab === tab
}

function isMobileTabActive(tab: 'keycode' | 'layer'): boolean {
  return editorStore.isMobilePanelOpen && editorStore.mobilePanelTab === tab
}

function selectTab(tab: SidebarTabType) {
  editorStore.setSidebarTab(tab)
  editorStore.setMobilePanelOpen(true)
}

function selectMobileOnlyTab(tab: 'keycode' | 'layer') {
  editorStore.setMobilePanelTab(tab)
}

function focusTab(tab: SidebarTabType) {
  editorStore.setSidebarTab(tab)
  const target = tab === 'properties' ? propertiesTabRef.value : optionsTabRef.value
  target?.focus()
}
</script>

<style scoped>
.tab { @apply text-sm font-medium min-h-[44px] md:min-h-0 py-2.5 md:py-3 px-3 md:px-2 border-b-2 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400; }
.active { @apply text-white border-blue-400 bg-gray-700/40; }
.inactive { @apply text-gray-400 border-transparent hover:text-gray-200 hover:bg-gray-700/30; }
</style>
