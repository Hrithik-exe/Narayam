import { useCallback, useEffect, useState } from 'react'
import { text, type Language } from './i18n'

type Status = 'checking' | 'connected' | 'failed'

function savedLanguage(): Language {
  try {
    return localStorage.getItem('language') === 'en' ? 'en' : 'ml'
  } catch {
    return 'ml'
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(savedLanguage)
  const [status, setStatus] = useState<Status>('checking')
  const t = text[language]

  const check = useCallback(async () => {
    setStatus('checking')
    try {
      const response = await fetch('/api/health', { signal: AbortSignal.timeout(5000) })
      const body = await response.json()
      setStatus(response.ok && body.database === 'ok' ? 'connected' : 'failed')
    } catch (error) {
      console.error('Health check failed', error)
      setStatus('failed')
    }
  }, [])

  useEffect(() => {
    void check()
  }, [check])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = text[language].title
    try {
      localStorage.setItem('language', language)
    } catch (error) {
      console.warn('Language choice was not saved', error)
    }
  }, [language])

  return (
    <main>
      <button onClick={() => setLanguage(language === 'ml' ? 'en' : 'ml')}>{t.language}</button>
      <h1>{t.title}</h1>
      <p role="status">{t[status]}</p>
      {status === 'failed' && <button onClick={() => void check()}>{t.retry}</button>}
    </main>
  )
}
