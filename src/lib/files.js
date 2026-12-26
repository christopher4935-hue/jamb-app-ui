// Gets a file off the app: the Android share sheet, the browser's share sheet,
// or a normal download. A web view cannot download, so the app writes the file
// and shares it. Resolves to 'shared', 'saved' or 'cancelled'.
import { IS_APP } from '../appConfig'

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result.split(',')[1])
  reader.onerror = () => reject(reader.error)
  reader.readAsDataURL(blob)
})

const cancelled = (e) => e?.name === 'AbortError' || /cancel/i.test(e?.message ?? '')

export async function shareFile(name, blob, text) {
  try {
    if (IS_APP) {
      const { Filesystem, Directory } = await import('@capacitor/filesystem')
      const { Share } = await import('@capacitor/share')
      const { uri } = await Filesystem.writeFile({ path: name, data: await toBase64(blob), directory: Directory.Cache })
      await Share.share({ files: [uri], text })
      return 'shared'
    }
    const file = new File([blob], name, { type: blob.type })
    // Share sheets exist on phones; on a computer a download is what people expect.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text })
      return 'shared'
    }
  } catch (e) {
    if (cancelled(e)) return 'cancelled'
    if (IS_APP) throw e
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
  return 'saved'
}
