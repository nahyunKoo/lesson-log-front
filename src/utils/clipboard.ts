// navigator.clipboard는 https와 localhost에서만 있어서, 같은 와이파이의 폰(http)에서는 이 방법만 된다.
function copyWithExecCommand(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.left = '-9999px'
  textarea.contentEditable = 'true'
  textarea.readOnly = false
  document.body.appendChild(textarea)

  textarea.focus()
  textarea.select()
  textarea.setSelectionRange(0, textarea.value.length)

  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!navigator.clipboard) return copyWithExecCommand(text)

  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return copyWithExecCommand(text)
  }
}
