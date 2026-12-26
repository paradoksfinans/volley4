// Register only in a secure context; the game remains usable without service workers.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js', {scope: './'});
      await navigator.serviceWorker.ready;
      document.documentElement.dataset.offlineReady = 'true';
    } catch (error) {
      console.warn('Offline initialization failed:', error);
    }
  });
}
