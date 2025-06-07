(function () {
  'use strict';

  function initializeWidgets() {
    // Find all widget containers
    const containers = document.querySelectorAll(
      '[id^="polymarket-price-ticker"]'
    );

    containers.forEach(function (container, index) {
      // Skip if already initialized
      if (container.querySelector('iframe')) {
        return;
      }

      // Get configuration from data attributes
      const theme = container.getAttribute('data-theme') || 'light';
      const transparent = container.getAttribute('data-transparent') || 'false';
      const showIcon = container.getAttribute('data-show-icon') || 'true';

      // Create iframe
      const iframe = document.createElement('iframe');
      iframe.style.width = '100%';
      iframe.style.height = '64px';
      iframe.style.border = 'none';
      iframe.style.display = 'block';

      // Build URL with parameters
      const params = new URLSearchParams({
        theme: theme,
        transparent: transparent,
        showIcon: showIcon,
        embed: 'true'
      });

      // Get the origin from the script src
      const scripts = document.getElementsByTagName('script');
      let scriptSrc = '';
      for (let i = 0; i < scripts.length; i++) {
        if (
          scripts[i].src &&
          scripts[i].src.includes('/widget/price-ticker.js')
        ) {
          scriptSrc = scripts[i].src;
          break;
        }
      }

      const origin = scriptSrc
        ? new URL(scriptSrc).origin
        : 'https://polymarketanalytics.com';

      iframe.src = `${origin}/widget/price-ticker/embed?${params.toString()}`;

      // Clear container and append iframe
      container.innerHTML = '';
      container.appendChild(iframe);
    });
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeWidgets);
  } else {
    // DOM is already loaded
    initializeWidgets();
  }

  // Also expose the function globally in case someone wants to manually initialize
  window.PolymarketPriceTicker = {
    init: initializeWidgets
  };
})();
