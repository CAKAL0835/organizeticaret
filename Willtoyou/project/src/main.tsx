import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import PublicForm from './PublicForm.tsx';
import './index.css';
import { installDialogs } from './lib/dialog';
import { installErrorReporting } from './lib/errorReport';

installDialogs();
installErrorReporting();

// Reklam/duyuru bağlantısıyla açılan herkese açık form: /?f=<kod> (giriş gerekmez, uygulama yüklenmez)
const formSlug = new URLSearchParams(window.location.search).get('f');

createRoot(document.getElementById('root')!).render(
  <StrictMode>{formSlug && /^[a-z0-9]{6,20}$/.test(formSlug) ? <PublicForm slug={formSlug} /> : <App />}</StrictMode>
);
