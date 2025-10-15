import React from 'react'
import ReactDOM from 'react-dom/client'
import { AppRouter } from './components/layout/AppRouter'
import { NotificationProvider } from './NotificationContext'
import { AuthProvider } from './AuthContext'
import { I18nProvider } from './i18n'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <I18nProvider>
        <NotificationProvider>
          <AuthProvider>
            <AppRouter />
          </AuthProvider>
        </NotificationProvider>
      </I18nProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)