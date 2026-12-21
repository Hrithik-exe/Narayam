// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'
import { text } from './i18n'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
})

const answer = (status: number, database: string) =>
  vi.fn(async () => new Response(JSON.stringify({ database }), { status }))

test('shows connected only when the server says the database is ok', async () => {
  vi.stubGlobal('fetch', answer(200, 'ok'))
  render(<App />)
  expect(await screen.findByText(text.ml.connected)).toBeTruthy()
})

test('shows failure when the database check fails, and can retry', async () => {
  vi.stubGlobal('fetch', answer(503, 'error'))
  render(<App />)
  expect(await screen.findByText(text.ml.failed)).toBeTruthy()

  vi.stubGlobal('fetch', answer(200, 'ok'))
  fireEvent.click(screen.getByText(text.ml.retry))
  expect(await screen.findByText(text.ml.connected)).toBeTruthy()
})

test('shows failure when the server is unreachable', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))))
  render(<App />)
  expect(await screen.findByText(text.ml.failed)).toBeTruthy()
})

test('switches language and remembers it', async () => {
  vi.stubGlobal('fetch', answer(200, 'ok'))
  render(<App />)
  fireEvent.click(screen.getByText(text.ml.language))
  expect(await screen.findByText(text.en.connected)).toBeTruthy()
  expect(localStorage.getItem('language')).toBe('en')
})
