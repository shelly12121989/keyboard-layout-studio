<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="close"
    >
      <div class="bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl mx-2 sm:mx-4 max-h-[85dvh] flex flex-col">
        <!-- ヘッダー -->
        <div class="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-700 flex items-center justify-between">
          <h2 class="text-lg sm:text-xl font-bold text-white">{{ t('dialogs.keycodePicker.title') }}</h2>
          <button
            @click="close"
            class="min-h-[40px] min-w-[40px] flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- 検索バー -->
        <div class="px-4 py-3 sm:px-6 border-b border-gray-700">
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t('dialogs.keycodePicker.searchPlaceholder')"
            class="w-full min-h-[44px] sm:min-h-0 px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <!-- タブ -->
        <div class="px-4 pt-3 sm:px-6 sm:pt-4 border-b border-gray-700">
          <div class="flex gap-2 overflow-x-auto">
            <button
              v-for="category in keycodeCategories"
              :key="category.name"
              @click="activeTab = category.name"
              :class="[
                'min-h-[40px] sm:min-h-0 px-3 sm:px-4 py-2 rounded-t transition-colors whitespace-nowrap text-sm',
                activeTab === category.name
                  ? 'bg-gray-900 text-white font-semibold'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              ]"
            >
              {{ category.label }}
            </button>
          </div>
        </div>

        <!-- キーコード一覧 -->
        <div class="flex-1 overflow-auto p-4 sm:p-6">
          <div
            v-if="filteredKeycodes.length === 0"
            class="text-center text-gray-400 py-8"
          >
            {{ t('dialogs.keycodePicker.noResults') }}
          </div>
          <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            <button
              v-for="keycode in filteredKeycodes"
              :key="keycode.code"
              @click="selectKeycode(keycode.code)"
              class="min-h-[48px] px-3 py-2.5 sm:px-4 sm:py-3 bg-gray-700 hover:bg-blue-600 text-white rounded transition-colors text-left"
              :title="keycode.description"
            >
              <div class="font-semibold text-sm truncate">{{ getKeycodeLabel(keycode.code, store.keyboardLayout) }}</div>
              <div class="text-xs text-gray-400 truncate">{{ keycode.code }}</div>
            </button>
          </div>
        </div>

        <!-- フッター -->
        <div class="px-4 py-3 sm:px-6 sm:py-4 border-t border-gray-700 flex justify-between items-center gap-2">
          <div class="text-xs sm:text-sm text-gray-400">
            {{ t('dialogs.keycodePicker.keycodeCount', { count: filteredKeycodes.length }) }}
          </div>
          <div class="flex gap-2">
            <button
              @click="selectKeycode('')"
              class="min-h-[40px] sm:min-h-0 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors text-sm"
            >
              {{ t('common.clear') }}
            </button>
            <button
              @click="close"
              class="min-h-[40px] sm:min-h-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors text-sm"
            >
              {{ t('common.close') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { keycodeCategories, searchKeycodes } from '../data/keycodes'
import { getKeycodeLabel } from '../data/keycode-labels'
import { useKeyboardStore } from '../stores/keyboard'

const { t } = useI18n()

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'select', keycode: string): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const store = useKeyboardStore()
const activeTab = ref(keycodeCategories[0].name)
const searchQuery = ref('')

const currentCategory = computed(() => {
  return keycodeCategories.find(c => c.name === activeTab.value) || keycodeCategories[0]
})

const filteredKeycodes = computed(() => {
  const query = searchQuery.value.trim()

  if (!query) {
    return currentCategory.value.keycodes
  }

  return searchKeycodes(query)
})

function selectKeycode(code: string) {
  emit('select', code)
  close()
}

function close() {
  emit('update:modelValue', false)
  searchQuery.value = ''
}
</script>

<style scoped>
/* スクロールバーのスタイル */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #374151;
}

::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}
</style>
