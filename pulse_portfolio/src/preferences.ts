// These keys are already used by returning visitors. Storage may be disabled
// by a browser policy, so settings always work in the current React session.
type Preferences = { showHome: 'yes' | 'no'; desktopLanguage: 'EN' | 'BN' }

export function getPreference(key: keyof Preferences) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function setPreference<K extends keyof Preferences>(key: K, value: Preferences[K]) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // The UI updates its state independently, even when the quota is full.
  }
}
