import { useState } from 'react'
import './App.css'

const LANGUAGES = [
  { code: 'hi', label: 'Hindi' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ar', label: 'Arabic' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ru', label: 'Russian' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'en', label: 'English' },
]

function App() {
  const [lang, setLang] = useState('hi')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function sendToTab(action, extra = {}) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    return chrome.tabs.sendMessage(tab.id, { action, ...extra })
  }

  async function handleTranslate() {
    setLoading(true)
    setDone(false)
    setStatus('Translating… this may take a few seconds.')
    try {
      const res = await sendToTab('translate', { lang })
      setStatus(`Done! Translated ${res.count} text segments.`)
      setDone(true)
    } catch {
      setStatus('Could not reach the page. Try refreshing and translating again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRestore() {
    setLoading(true)
    try {
      await sendToTab('restore')
      setStatus('Page restored to original.')
      setDone(false)
    } catch {
      setStatus('Error restoring page.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="popup">
      <header>
        <span className="logo">T</span>
        <h1>Website Translator</h1>
      </header>

      <label htmlFor="lang-select">Translate to</label>
      <select
        id="lang-select"
        value={lang}
        onChange={e => setLang(e.target.value)}
        disabled={loading}
      >
        {LANGUAGES.map(l => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>

      <div className="actions">
        <button onClick={handleTranslate} disabled={loading || done}>
          {loading ? 'Translating…' : 'Translate'}
        </button>
        <button className="secondary" onClick={handleRestore} disabled={loading || !done}>
          Restore
        </button>
      </div>

      {status && <p className={`status ${done ? 'success' : ''}`}>{status}</p>}

      <p className="note">Powered by MyMemory · Free · No key needed</p>
    </div>
  )
}

export default App
