(() => {
  if (!('serviceWorker' in navigator)) return;

  const isSecureContext = window.isSecureContext ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1';

  if (!isSecureContext) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then(registration => {
        console.info('Un Caracol: modo instalable preparado.', registration.scope);
      })
      .catch(error => {
        console.error('Un Caracol: no se pudo activar el modo sin conexión.', error);
      });
  });
})();
