// Lightweight browser logger with levels, timestamps, contextual labels and optional persistence
const levels = { debug: 10, info: 20, warn: 30, error: 40, off: 100 }
let currentLevel = levels.info

// Persistence configuration
const STORAGE_KEY = 'memories:logs'
let persistEnabled = false
let maxEntries = 1000

function formatMessageObj(levelName, label, msg) {
  const ts = new Date().toISOString()
  return {
    ts,
    level: levelName,
    label: label || '',
    payload: msg === undefined || msg === null ? '' : msg
  }
}

function formatMessage(levelName, label, msg) {
  const o = formatMessageObj(levelName, label, msg)
  let payload = ''
  try {
    payload = typeof o.payload === 'string' ? o.payload : JSON.stringify(o.payload)
  } catch (e) {
    payload = String(o.payload)
  }
  return `[${o.ts}] [${o.level.toUpperCase()}]${o.label ? ` [${o.label}]` : ''} ${payload}`
}

function shouldLog(levelName) {
  return levels[levelName] >= currentLevel
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch (e) {
    // If parse fails, clear the key to avoid future issues
    try { localStorage.removeItem(STORAGE_KEY) } catch (e2) {}
    return []
  }
}

function writeStore(arr) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr))
  } catch (e) {
    // ignore quota errors silently
    console.warn('[Logger] failed to persist logs to localStorage', e)
  }
}

function persist(obj) {
  if (!persistEnabled) return
  try {
    const arr = readStore()
    arr.push(obj)
    // Trim to maxEntries
    if (arr.length > maxEntries) arr.splice(0, arr.length - maxEntries)
    writeStore(arr)
  } catch (e) {
    console.warn('[Logger] persist error', e)
  }
}

export function setLevel(name) {
  if (typeof name === 'string' && levels[name] !== undefined) {
    currentLevel = levels[name]
  } else if (typeof name === 'number') {
    currentLevel = name
  }
}

export function enablePersistence(enable = true, opts = {}) {
  persistEnabled = !!enable
  if (opts.maxEntries && Number.isFinite(opts.maxEntries)) {
    maxEntries = Math.max(1, Math.floor(opts.maxEntries))
  }
  return persistEnabled
}

export function getPersistedLogs() {
  return readStore()
}

export function clearPersistedLogs() {
  try { localStorage.removeItem(STORAGE_KEY) } catch (e) {}
}

export function setMaxEntries(n) {
  if (Number.isFinite(n) && n > 0) maxEntries = Math.floor(n)
}

export function createLogger(label = '') {
  return {
    debug: (msg) => {
      if (!shouldLog('debug')) return
      const fm = formatMessage('debug', label, msg)
      console.debug(fm)
      persist(formatMessageObj('debug', label, msg))
    },
    info: (msg) => {
      if (!shouldLog('info')) return
      const fm = formatMessage('info', label, msg)
      console.info(fm)
      persist(formatMessageObj('info', label, msg))
    },
    warn: (msg) => {
      if (!shouldLog('warn')) return
      const fm = formatMessage('warn', label, msg)
      console.warn(fm)
      persist(formatMessageObj('warn', label, msg))
    },
    error: (msg) => {
      if (!shouldLog('error')) return
      const fm = formatMessage('error', label, msg)
      console.error(fm)
      persist(formatMessageObj('error', label, msg))
    },
    level: () => Object.keys(levels).find(k => levels[k] === currentLevel)
  }
}

export default createLogger
