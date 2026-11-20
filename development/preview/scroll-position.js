const navigationEntry = performance.getEntriesByType('navigation')[0];

if (navigationEntry?.type === 'reload') {
  history.scrollRestoration = 'manual';
  if (location.hash) {
    history.replaceState(history.state, '', `${location.pathname}${location.search}`);
  }
  window.addEventListener('pageshow', () => {
    window.scrollTo(0, 0);
  }, { once: true });
} else {
  history.scrollRestoration = 'auto';
}
