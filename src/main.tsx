import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { GlobalImageLightbox } from './components/ImageLightbox';
import { LanguageProvider } from './i18n/LanguageContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
    <GlobalImageLightbox />
  </LanguageProvider>
);

