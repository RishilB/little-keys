import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import App from './App';
import { startInstall } from './lib/install';
import { adoptOldNames } from './lib/storage';
import { AppProvider } from './state/AppContext';
import './styles.css';

// Before anything reads what was saved.
adoptOldNames();
startInstall();

// Older iPhones pinch-zoom whatever the page says. Only Safari has this event.
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
);
