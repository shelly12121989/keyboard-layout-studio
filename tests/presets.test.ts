import { describe, expect, it } from 'vitest'
import { getPresets } from '../src/services/presets'
import { exportToQMK, exportToQMKKeymapC, exportToVial } from '../src/utils/export'

describe('プリセットテンプレート', () => {
  it('オーソリニアを含む全プリセットが正しい形式で読み込める', () => {
    const presets = getPresets()
    const ortho = presets.find(preset => preset.id === 'ortholinear')

    expect(ortho).toBeDefined()
    expect(ortho?.name).toBe('Ortholinear (4x12)')
    expect(ortho?.layout.keys).toHaveLength(48)
    expect(ortho?.layout.layerCount).toBe(3)
  })

  it('全プリセットでキーID・マトリクス座標が重複せずエクスポートできる', () => {
    const presets = getPresets()

    for (const preset of presets) {
      const ids = new Set(preset.layout.keys.map(key => key.id))
      expect(ids.size).toBe(preset.layout.keys.length)

      const matrixCoords = new Set(
        preset.layout.keys.map(key => `${key.matrix.row},${key.matrix.col}`)
      )
      expect(matrixCoords.size).toBe(preset.layout.keys.length)

      expect(() => exportToQMK(preset.layout)).not.toThrow()
      expect(() => exportToVial(preset.layout)).not.toThrow()
      expect(() => exportToQMKKeymapC(preset.layout)).not.toThrow()
    }
  })
})
