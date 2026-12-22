// Import preferences from v23 once. Never write to v23's storage keys.
type Preference = 'language' | 'visited'
export function readPreference(key: Preference): string | null {
  try {
    const current = localStorage.getItem('recafco-v24-' + key)
    if (current !== null) return current
    const previous = localStorage.getItem('recafco-' + key)
    if (previous !== null) savePreference(key, previous)
    return previous
  } catch {
    return null
  }
}

export function savePreference(key: Preference, value: string): void {
  try {
    localStorage.setItem('recafco-v24-' + key, value)
  } catch {
    /* Private browsing can disable persistent storage. */
  }
}
