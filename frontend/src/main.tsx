import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ENABLE_MOCK } from './config/mock'

async function enableMocking() {
  if (!import.meta.env.DEV || !ENABLE_MOCK) {
    return
  }

  const { worker } = await import('./mocks/browser')

  // MSW Service Workerを起動
  return worker.start()
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
