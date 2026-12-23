/** Writes text to the clipboard from an extension page. Resolves false when the browser refuses the write. */
export const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text)

    return true
  } catch {
    return false
  }
}
