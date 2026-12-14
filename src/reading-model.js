export const preferenceKey = 'rota03.reading.v1'
export const defaults = { large: false, contrast: false, motion: false }

export function parsePreferences(raw) {
  let value
  try {
    value = JSON.parse(raw)
  } catch {
    value = null
  }
  return Object.fromEntries(Object.keys(defaults).map(key => [key, value?.[key] === true]))
}

export function readPreferences(browser) {
  try {
    return parsePreferences(browser.localStorage.getItem(preferenceKey))
  } catch {
    return parsePreferences(null)
  }
}

export function savePreferences(browser, value) {
  try {
    browser.localStorage.setItem(preferenceKey, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
