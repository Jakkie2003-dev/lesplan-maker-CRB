import {Capacitor} from '@capacitor/core';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (
  typeof window !== 'undefined' &&
  window.location.protocol !== 'file:' &&
  !Capacitor.isNativePlatform()
) {
  registerSW({immediate: true});
}

createRoot(document.getElementById('root')!).render(<App />);
