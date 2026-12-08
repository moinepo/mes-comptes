import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { initInstallCapture, requestPersistence } from './ui/install';
import { initServiceWorker } from './ui/sw';

initInstallCapture();
initServiceWorker();
requestPersistence();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
