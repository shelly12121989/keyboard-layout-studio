<template>
  <div class="h-[100dvh] w-full flex flex-col bg-gray-900 overflow-hidden">
    <header class="bg-gray-800 border-b border-gray-700 shrink-0">
      <div class="px-3 py-2 md:px-4 md:py-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 md:gap-3 min-w-0">
          <img src="/kls-logo.png" alt="Keyboard Layout Studio" class="h-6 md:h-8 object-contain" />
          <button
            @click="showAboutDialog = true"
            class="min-h-[36px] md:min-h-0 px-1 text-xs text-gray-400 hover:text-gray-300 transition-colors cursor-pointer shrink-0"
          >
            v{{ appVersion }}
          </button>
        </div>

        <!-- スマホ用コンパクトアクション -->
        <div class="flex items-center gap-1.5 md:hidden shrink-0">
          <button
            type="button"
            @click="handleOpenLayout"
            class="min-h-[40px] min-w-[40px] px-2.5 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-xs font-semibold flex items-center gap-1"
            :title="t('common.open')"
            :aria-label="t('common.open')"
          >
            <i class="fa-solid fa-folder-open"></i>
            <span class="hidden sm:inline">{{ t('common.open') }}</span>
          </button>
          <button
            type="button"
            @click="handleSaveLayout"
            class="min-h-[40px] min-w-[40px] px-2.5 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-xs font-semibold flex items-center gap-1"
            :title="t('common.save')"
            :aria-label="t('common.save')"
          >
            <i class="fa-solid fa-floppy-disk"></i>
            <span class="hidden sm:inline">{{ t('common.save') }}</span>
          </button>
          <button
            type="button"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            :aria-expanded="isMobileMenuOpen"
            :aria-label="t('header.menu')"
            class="min-h-[40px] min-w-[40px] px-2.5 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors flex items-center justify-center"
          >
            <i :class="isMobileMenuOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'"></i>
          </button>
        </div>

        <!-- PC用右側ボタングループ -->
        <div class="hidden md:flex items-center gap-4">
          <!-- 言語切り替え -->
          <LanguageSelector />

          <!-- キーボードレイアウト設定 -->
          <div class="flex items-center gap-2">
            <label for="keyboard-layout" class="text-sm text-gray-300">{{ t('header.layoutType') }}</label>
            <select
              id="keyboard-layout"
              :value="store.keyboardLayout"
              @change="handleLayoutChange($event)"
              class="px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 hover:bg-gray-600 transition-colors text-sm"
            >
              <option value="ANSI">ANSI</option>
              <option value="JIS">JIS</option>
            </select>
          </div>

          <button
            @click="showNewLayoutDialog = true"
            class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm font-semibold"
          >
            <i class="fa-solid fa-file-circle-plus"></i> {{ t('common.newLayout') }}
          </button>
          <button
            @click="handleOpenLayout"
            class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm font-semibold"
          >
            <i class="fa-solid fa-folder-open"></i> {{ t('common.open') }}
          </button>
          <!-- 保存ボタン + 保存先トグル -->
          <div class="flex items-center">
            <button
              @click="handleSaveLayout"
              class="px-4 py-2 bg-gray-600 text-white rounded-l hover:bg-gray-700 transition-colors text-sm font-semibold border-r border-gray-500"
            >
              <i class="fa-solid fa-floppy-disk"></i> {{ t('common.save') }}
            </button>
            <div class="flex rounded-r overflow-hidden border border-gray-600 border-l-0">
              <button
                @click="store.setSaveDestination('local')"
                :class="[
                  'px-3 py-2 text-sm transition-colors',
                  store.saveDestination === 'local'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                ]"
                :title="t('header.saveToLocal')"
              >
                <i class="fa-solid fa-hard-drive"></i>
              </button>
              <button
                @click="store.isLoggedIn ? store.setSaveDestination('gist') : (showGitHubLoginDialog = true)"
                :class="[
                  'px-3 py-2 text-sm transition-colors',
                  store.saveDestination === 'gist'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600',
                  !store.isLoggedIn && 'opacity-60'
                ]"
                :title="store.isLoggedIn ? t('header.saveToGist') : t('header.pleaseLoginGitHub')"
              >
                <i class="fa-brands fa-github"></i>
              </button>
            </div>
          </div>

          <!-- GitHub関連 -->
          <div class="border-l border-gray-600 pl-4 ml-2">
            <GitHubUserBadge
              v-if="store.isLoggedIn && store.githubAuth"
              :auth="store.githubAuth"
              @logout="handleGitHubLogout"
            />
            <button
              v-else
              @click="showGitHubLoginDialog = true"
              class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm font-semibold"
            >
              <i class="fa-brands fa-github"></i> {{ t('header.loginWithGitHub') }}
            </button>
          </div>
        </div>
      </div>

      <!-- スマホ用展開メニュー -->
      <div
        v-if="isMobileMenuOpen"
        class="md:hidden border-t border-gray-700 bg-gray-800 px-3 py-3 space-y-3"
      >
        <div class="grid grid-cols-2 gap-2">
          <LanguageSelector class="w-full min-h-[44px]" />
          <div class="flex items-center gap-2">
            <label for="mobile-keyboard-layout" class="text-xs text-gray-300 shrink-0">{{ t('header.layoutType') }}</label>
            <select
              id="mobile-keyboard-layout"
              :value="store.keyboardLayout"
              @change="handleLayoutChange($event)"
              class="flex-1 min-w-0 min-h-[44px] px-2 py-2 bg-gray-700 text-white rounded border border-gray-600 text-sm"
            >
              <option value="ANSI">ANSI</option>
              <option value="JIS">JIS</option>
            </select>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="showNewLayoutDialog = true; isMobileMenuOpen = false"
            class="flex-1 min-h-[44px] px-3 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm font-semibold flex items-center justify-center gap-1.5"
          >
            <i class="fa-solid fa-file-circle-plus"></i>
            <span>{{ t('common.newLayout') }}</span>
          </button>

          <div class="flex items-center gap-1.5">
            <span class="text-xs text-gray-400">{{ t('header.saveDestination') }}</span>
            <div class="flex rounded overflow-hidden border border-gray-600">
              <button
                type="button"
                @click="store.setSaveDestination('local')"
                :class="[
                  'min-h-[44px] min-w-[44px] px-3 text-sm transition-colors',
                  store.saveDestination === 'local'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                ]"
                :title="t('header.saveToLocal')"
                :aria-label="t('header.saveToLocal')"
              >
                <i class="fa-solid fa-hard-drive"></i>
              </button>
              <button
                type="button"
                @click="store.isLoggedIn ? store.setSaveDestination('gist') : (showGitHubLoginDialog = true, isMobileMenuOpen = false)"
                :class="[
                  'min-h-[44px] min-w-[44px] px-3 text-sm transition-colors',
                  store.saveDestination === 'gist'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600',
                  !store.isLoggedIn && 'opacity-60'
                ]"
                :title="store.isLoggedIn ? t('header.saveToGist') : t('header.pleaseLoginGitHub')"
                :aria-label="store.isLoggedIn ? t('header.saveToGist') : t('header.pleaseLoginGitHub')"
              >
                <i class="fa-brands fa-github"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="pt-1 border-t border-gray-700 flex items-center justify-between">
          <GitHubUserBadge
            v-if="store.isLoggedIn && store.githubAuth"
            :auth="store.githubAuth"
            @logout="handleGitHubLogout"
          />
          <button
            v-else
            type="button"
            @click="showGitHubLoginDialog = true; isMobileMenuOpen = false"
            class="w-full min-h-[44px] px-4 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm font-semibold"
          >
            <i class="fa-brands fa-github mr-1.5"></i>{{ t('header.loginWithGitHub') }}
          </button>
        </div>
      </div>
    </header>

    <div class="flex flex-1 min-h-0 overflow-hidden">
      <!-- メインエリア（タブ切り替え） -->
      <main class="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden bg-gray-900">
        <!-- タブヘッダー -->
        <div class="flex gap-1 px-2 pt-2 md:px-4 md:pt-4 bg-gray-900 shrink-0">
          <button
            @click="activeTab = 'layout'"
            :class="[
              'min-h-[40px] md:min-h-0 px-4 py-2 rounded-t transition-colors text-sm',
              activeTab === 'layout'
                ? 'bg-gray-800 text-white font-semibold'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            ]"
          >
            {{ t('tabs.layout') }}
          </button>
          <button
            @click="switchToJsonTab"
            :class="[
              'min-h-[40px] md:min-h-0 px-4 py-2 rounded-t transition-colors text-sm',
              activeTab === 'json'
                ? 'bg-gray-800 text-white font-semibold'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            ]"
          >
            {{ t('tabs.json') }}
          </button>
        </div>

        <!-- タブコンテンツ -->
        <div class="flex-1 min-h-0 overflow-hidden">
          <!-- レイアウトタブ -->
          <div v-show="activeTab === 'layout'" class="h-full flex flex-col md:flex-row min-h-0 overflow-hidden" @keydown="handleLayoutKeyDown">
            <!-- キャンバスエリア -->
            <div class="flex-1 min-h-0 min-w-0 overflow-hidden">
              <KeyboardCanvas />
            </div>
            <EditorSidebar />
          </div>

          <!-- JSONタブ -->
          <div v-show="activeTab === 'json'" class="h-full min-h-0 overflow-hidden">
            <JsonEditor @switch-to-layout="handleJsonError" />
          </div>
        </div>
      </main>
    </div>

    <!-- 新規作成確認ダイアログ -->
    <ConfirmDialog
      :show="showNewLayoutDialog"
      :title="t('dialogs.newLayout.title')"
      :message="t('dialogs.newLayout.message')"
      :confirm-text="t('dialogs.newLayout.confirm')"
      @confirm="handleNewLayout"
      @cancel="showNewLayoutDialog = false"
    />

    <!-- レイアウト一覧ダイアログ -->
    <SavedListDialog
      :show="showLayoutListDialog"
      :items="layoutList"
      :loading="layoutListLoading"
      :error="layoutListError"
      :is-logged-in="store.isLoggedIn"
      @select="handleLayoutSelect"
      @select-preset="handlePresetSelect"
      @delete="handleDeleteRequest"
      @cancel="showLayoutListDialog = false"
      @login="showLayoutListDialog = false; showGitHubLoginDialog = true"
    />

    <!-- 削除確認ダイアログ -->
    <ConfirmDialog
      :show="showDeleteConfirmDialog"
      :title="t('dialogs.deleteLayout.title')"
      :message="t('dialogs.deleteLayout.message', { name: layoutToDelete?.filename })"
      :confirm-text="t('dialogs.deleteLayout.confirm')"
      @confirm="handleDeleteConfirm"
      @cancel="showDeleteConfirmDialog = false"
    />

    <!-- 開く確認ダイアログ -->
    <ConfirmDialog
      :show="showOpenConfirmDialog"
      :title="t('dialogs.openConfirm.title')"
      :message="t('dialogs.openConfirm.message')"
      :confirm-text="t('dialogs.openConfirm.confirm')"
      @confirm="handleOpenConfirm"
      @cancel="showOpenConfirmDialog = false"
    />

    <!-- バージョン情報ダイアログ -->
    <AboutDialog
      :show="showAboutDialog"
      :version="appVersion"
      @cancel="showAboutDialog = false"
    />

    <!-- GitHubログインダイアログ -->
    <GitHubLoginDialog
      :show="showGitHubLoginDialog"
      @cancel="showGitHubLoginDialog = false"
    />

    <!-- トースト通知 -->
    <div
      v-if="toast.isVisible.value"
      :class="[
        'fixed top-14 md:top-20 right-2 md:right-4 left-2 md:left-auto text-white px-4 md:px-6 py-3 rounded shadow-lg z-50 text-sm',
        toast.type.value === 'success' ? 'bg-green-600' : 'bg-red-600'
      ]"
    >
      {{ toast.message.value }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import KeyboardCanvas from './components/KeyboardCanvas.vue'
import EditorSidebar from './components/EditorSidebar.vue'
import JsonEditor from './components/JsonEditor.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import SavedListDialog from './components/SavedListDialog.vue'
import AboutDialog from './components/AboutDialog.vue'
import GitHubLoginDialog from './components/GitHubLoginDialog.vue'
import GitHubUserBadge from './components/GitHubUserBadge.vue'
import LanguageSelector from './components/LanguageSelector.vue'
import { useKeyboardStore } from './stores/keyboard'
import { useEditorStore } from './stores/editor'
import { useToast } from './composables/useToast'
import { useKeyboardShortcuts } from './composables/useKeyboardShortcuts'
import { GitHubService, filterKLSGists, getGitHubErrorMessage, exchangeCodeForToken, clearOAuthSession } from './services/github'
import { saveLayoutToGist } from './services/layout-save'
import { STORAGE_KEYS } from './constants/storage'
import type { PresetInfo } from './services/presets'
import type { KeyboardLayout } from './types/keyboard'
import type { SavedLayoutItem } from './types/github'

const { t } = useI18n()

// アプリケーションバージョン（package.jsonから自動取得）
const appVersion = __APP_VERSION__

const store = useKeyboardStore()
const editorStore = useEditorStore()
const toast = useToast()

const activeTab = ref<'layout' | 'json'>('layout')
const isMobileMenuOpen = ref(false)
const showNewLayoutDialog = ref(false)
const showAboutDialog = ref(false)

// レイアウト一覧関連
const showLayoutListDialog = ref(false)
const layoutList = ref<SavedLayoutItem[]>([])
const layoutListLoading = ref(false)
const layoutListError = ref<string | null>(null)

// 削除関連
const showDeleteConfirmDialog = ref(false)
const layoutToDelete = ref<SavedLayoutItem | null>(null)

// 開く確認関連
const showOpenConfirmDialog = ref(false)
const pendingLayoutToOpen = ref<SavedLayoutItem | null>(null)

// GitHub認証関連
const showGitHubLoginDialog = ref(false)

const { handleKeyDown } = useKeyboardShortcuts({
  undo: () => store.undo(),
  redo: () => store.redo(),
  moveSelectedKeys: (dx, dy) => store.moveSelectedKeys(dx, dy),
  resizeSelectedKeys: (dw, dh) => store.resizeSelectedKeys(dw, dh),
  deleteSelectedKeys: () => store.deleteSelectedKeys(),
  copySelectedKeys: () => store.copySelectedKeys(),
  pasteKeys: () => store.pasteKeys(),
  rotateSelectedKeys: angle => store.rotateSelectedKeys(angle),
  rotateSelectedKeysAroundCenter: angle => {
    if (!store.rotateSelectedKeysAroundCenter(angle)) toast.showToast(t('canvas.rotationOutOfBounds'), 'error')
  }
}, () => store.selectedKeyIds.length > 0)

function handleLayoutKeyDown(event: KeyboardEvent) {
  if (editorStore.layoutOptionPreview || event.isComposing || event.defaultPrevented) return
  const target = event.target
  if (target instanceof Element && target.closest(
    'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="dialog"], [aria-modal="true"], .fixed.inset-0'
  )) return
  handleKeyDown(event)
}

function switchToJsonTab() {
  activeTab.value = 'json'
}

function handleJsonError() {
  // JSONエラーがあった場合、JSONタブに戻す
  activeTab.value = 'json'
}

function handleLayoutChange(event: Event) {
  const target = event.target as HTMLSelectElement
  const value = target.value as 'ANSI' | 'JIS'
  store.setKeyboardLayout(value)
}

// OAuthコールバックを処理
async function handleOAuthCallback(): Promise<void> {
  const urlParams = new URLSearchParams(window.location.search)
  if (!urlParams.has('code') && !urlParams.has('error')) return

  // 通信を待たずにURLから認証情報を除く
  window.history.replaceState({}, '', window.location.pathname)

  try {
    if (!import.meta.env.VITE_GITHUB_CLIENT_ID) {
      clearOAuthSession()
      toast.showToast(t('toast.clientIdNotSet'), 'error')
      return
    }
    const { access_token } = await exchangeCodeForToken(urlParams)
    const service = new GitHubService(access_token)
    const user = await service.validateToken()

    store.setGitHubAuth({
      token: access_token,
      username: user.login,
      avatarUrl: user.avatar_url
    })

    toast.showToast(t('toast.authenticatedAs', { username: user.login }), 'success')
  } catch (error) {
    toast.showToast(t('toast.authError', { error: getGitHubErrorMessage(error) }), 'error')
  }
}

// ページロード時に認証情報を復元し、OAuthコールバックを処理
onMounted(async () => {
  store.loadGitHubAuth()
  await handleOAuthCallback()
})

function handleGitHubLogout() {
  store.logoutGitHub()
}

function handleNewLayout() {
  store.createNewLayout()
  showNewLayoutDialog.value = false
  // レイアウトタブに切り替え
  activeTab.value = 'layout'
}

// ローカルストレージからレイアウト一覧を取得
function getLocalLayouts(): SavedLayoutItem[] {
  const layouts: SavedLayoutItem[] = []

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(STORAGE_KEYS.LAYOUT_PREFIX)) {
      const content = localStorage.getItem(key)
      if (content) {
        try {
          const layout: KeyboardLayout = JSON.parse(content)
          layouts.push({
            id: key,
            filename: `${layout.name || 'Untitled'}.kls.json`,
            description: layout.metadata?.description || '',
            updatedAt: layout.metadata?.modified || layout.metadata?.created || new Date().toISOString(),
            source: 'local'
          })
        } catch (e) {
          console.error('レイアウト読み込みエラー:', e)
        }
      }
    }
  }

  return layouts
}

// LocalStorage + Gistから開く
async function handleOpenLayout() {
  showLayoutListDialog.value = true
  layoutListLoading.value = true
  layoutListError.value = null
  layoutList.value = [] // 古いデータをクリアして最新状態を取得

  try {
    // ローカルレイアウトを取得
    const localLayouts = getLocalLayouts()

    // Gistからレイアウトを取得（認証済みの場合のみ）
    let gistLayouts: SavedLayoutItem[] = []
    if (store.githubAuth) {
      try {
        const service = new GitHubService(store.githubAuth.token)
        const gists = await service.listGists()
        gistLayouts = filterKLSGists(gists)
      } catch (e) {
        // Gist取得エラーは警告として表示し、ローカルのみ表示
        console.warn('Gist取得エラー:', e)
        layoutListError.value = t('dialogs.openLayout.gistFetchError')
      }
    }

    // マージして更新日時でソート（新しい順）
    const allLayouts = [...localLayouts, ...gistLayouts]
    allLayouts.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

    layoutList.value = allLayouts
  } catch (error) {
    layoutListError.value = error instanceof Error ? error.message : t('toast.listFetchFailed')
  } finally {
    layoutListLoading.value = false
  }
}

function handleLayoutSelect(item: SavedLayoutItem) {
  // 編集中の内容がある場合は確認ダイアログを表示
  if (store.canUndo) {
    pendingLayoutToOpen.value = item
    showOpenConfirmDialog.value = true
    return
  }

  // 履歴がない場合は直接ロード
  loadLayoutFromSource(item)
}

function handlePresetSelect(preset: PresetInfo) {
  const hasCorrectedValues = store.loadLayout(preset.layout)
  store.clearLayoutSource()
  showLayoutListDialog.value = false
  activeTab.value = 'layout'
  if (hasCorrectedValues) {
    toast.showToast(t('toast.valuesCorrected'), 'success')
  }
}

async function loadLayoutFromSource(item: SavedLayoutItem) {
  try {
    let hasCorrectedValues = false

    if (item.source === 'local') {
      // ローカルストレージから読み込み
      const content = localStorage.getItem(item.id)
      if (!content) {
        alert(t('toast.layoutNotFound'))
        return
      }

      const layout = JSON.parse(content) as KeyboardLayout
      hasCorrectedValues = store.loadLayout(layout)
      store.setLayoutSource('local')
    } else {
      // Gistから読み込み
      if (!store.githubAuth) {
        alert(t('header.pleaseLoginGitHub'))
        return
      }

      const service = new GitHubService(store.githubAuth.token)
      const gist = await service.getGist(item.id)
      const fileKey = item.gistFileKey || Object.keys(gist.files).find(k => k.endsWith('.kls.json'))
      if (!fileKey || !gist.files[fileKey]) {
        alert(t('toast.fileNotFound'))
        return
      }

      const content = gist.files[fileKey].content
      if (!content) {
        alert(t('toast.fileContentEmpty'))
        return
      }

      const layout = JSON.parse(content) as KeyboardLayout
      hasCorrectedValues = store.loadLayout(layout)
      store.setLayoutSource('gist', item.id, fileKey)
    }

    showLayoutListDialog.value = false
    activeTab.value = 'layout'

    if (hasCorrectedValues) {
      toast.showToast(t('toast.valuesCorrected'), 'success')
    }
  } catch (error) {
    alert(t('toast.loadFailed'))
    console.error(error)
  }
}

function handleOpenConfirm() {
  if (!pendingLayoutToOpen.value) {
    return
  }

  loadLayoutFromSource(pendingLayoutToOpen.value)
  showOpenConfirmDialog.value = false
  pendingLayoutToOpen.value = null
}

function handleDeleteRequest(item: SavedLayoutItem) {
  layoutToDelete.value = item
  showDeleteConfirmDialog.value = true
}

async function handleDeleteConfirm() {
  if (!layoutToDelete.value) {
    return
  }

  const itemToDelete = layoutToDelete.value

  try {
    if (itemToDelete.source === 'local') {
      // ローカルストレージから削除
      localStorage.removeItem(itemToDelete.id)
    } else {
      // Gistから削除
      if (!store.githubAuth) {
        alert(t('header.pleaseLoginGitHub'))
        return
      }
      const service = new GitHubService(store.githubAuth.token)
      await service.deleteGist(itemToDelete.id)
    }

    // リストから即座に削除（APIキャッシュを待たずに反映）
    layoutList.value = layoutList.value.filter(item => {
      if (item.source !== itemToDelete.source) return true
      if (item.source === 'local') return item.id !== itemToDelete.id
      // Gistの場合はgistIdとfileKeyで比較
      return !(item.id === itemToDelete.id && item.gistFileKey === itemToDelete.gistFileKey)
    })

    showDeleteConfirmDialog.value = false
    layoutToDelete.value = null
  } catch (error) {
    alert(t('toast.deleteFailed', { error: getGitHubErrorMessage(error) }))
    console.error(error)
  }
}

// 保存処理（saveDestinationに応じてローカルまたはGistに保存）
async function handleSaveLayout() {
  const content = JSON.stringify(store.layout, null, 2)

  if (store.saveDestination === 'gist') {
    // Gistに保存
    try {
      if (!store.githubAuth) {
        showGitHubLoginDialog.value = true
        return
      }

      const service = new GitHubService(store.githubAuth.token)

      const target = store.layoutSource === 'gist' && store.layoutGistId
        ? { gistId: store.layoutGistId, fileKey: store.layoutGistFileKey }
        : undefined
      const saved = await saveLayoutToGist(service, store.layout, target)
      store.setLayoutSource('gist', saved.gistId, saved.fileKey)
      toast.showToast(t('toast.savedToGist'))
    } catch (error) {
      alert(t('toast.saveFailed', { error: getGitHubErrorMessage(error) }))
      console.error(error)
    }
  } else {
    // ローカルストレージに保存
    try {
      const key = STORAGE_KEYS.LAYOUT_PREFIX + (store.layout.name || 'untitled')
      localStorage.setItem(key, content)
      store.setLayoutSource('local')
      toast.showToast(t('toast.saved'))
    } catch (error) {
      alert(t('toast.localStorageError'))
      console.error(error)
    }
  }
}
</script>
