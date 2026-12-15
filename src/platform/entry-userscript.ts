import { PinDriftApp } from '../app';

function boot(): void {
  if (window.top !== window.self) return;
  void PinDriftApp.mount();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
