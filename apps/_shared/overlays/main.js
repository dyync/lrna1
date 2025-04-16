/* apps/_shared/overlays/main.js */
// This wrapper makes the openOverlay function available globally while keeping the original module structure
(function() {
  // Check if already initialized
  if (window.overlayMainInitialized) {
    console.log("Overlay main.js already initialized - skipping");
    return;
  }
  
  window.overlayMainInitialized = true;
  console.log("Initializing overlay main functions");
  
  // Function to initialize the slider with event listeners
  function initializeSlider(startOverlay) {
    const slider = startOverlay.querySelector('#slider');
    const thumbLabel = startOverlay.querySelector('#slider-thumb-label');
    const sliderValueElem = startOverlay.querySelector('#slider-value');
    
    if (!slider || !thumbLabel || !sliderValueElem) {
      console.error("Ein oder mehrere Slider-Elemente nicht gefunden:", { slider, thumbLabel, sliderValueElem });
      return;
    }
    
    // Funktion zur Aktualisierung des Sliders:
    const updateSlider = () => {
      // Hole den aktuellen Wert und konvertiere ihn in eine Zahl
      const value = parseFloat(slider.value);
      const max = parseFloat(slider.max);
    
      // Aktualisiere den angezeigten Wert im statischen Label und im Thumb-Label
      sliderValueElem.textContent = value;
      thumbLabel.textContent = value;
    
      // Berechne den prozentualen Anteil (z. B. 50/100 = 0.5)
      const fraction = value / max;
      // Berechne den zur Verfügung stehenden Platz, indem die Breite des Thumb-Labels abgezogen wird
      const space = slider.offsetWidth - thumbLabel.offsetWidth;
      // Errechne die neue Position des Thumb-Labels
      const newLeft = fraction * space;
    
      thumbLabel.style.left = newLeft + 'px';

    };
    
    // Make sure only one event listener is attached
    slider.removeEventListener('input', updateSlider);
    slider.addEventListener('input', updateSlider);
    
    // Initial update
    updateSlider();
    
    return updateSlider;
  }
  
  // This function is called by the module-exported startgame.js
  // and exposes the openOverlay function to the global scope
  window.openOverlay = function(config) {
    // Hole das Startgame-Overlay-Element (nur dieses soll verwendet werden)
    const startOverlay = document.querySelector('.overlay.startgame');
    if (!startOverlay) {
      console.error("Startgame-Overlay nicht gefunden!");
      return Promise.reject("Overlay not found");
    }
  
    // Setze den Overlay-Titel, falls im Konfigurationsobjekt definiert
    if (config.title) {
      const titleElem = startOverlay.querySelector('#overlay-title');
      if (titleElem) {
        titleElem.textContent = config.title;
      }
    }
  
    // Falls eine Slider-Konfiguration vorliegt, wende sie an:
    if (config.slider) {
      const slider = startOverlay.querySelector('#slider');
      if (slider) {
        slider.min = config.slider.min;
        slider.max = config.slider.max;
        slider.value = config.slider.default;
        slider.step = config.slider.step || 1;
  
        const sliderValueElem = startOverlay.querySelector('#slider-value');
        if (sliderValueElem) {
          sliderValueElem.textContent = config.slider.default;
        }
        const thumbLabel = startOverlay.querySelector('#slider-thumb-label');
        if (thumbLabel) {
          thumbLabel.textContent = config.slider.default;
        }
      }
    }
  
    // Stelle sicher, dass das Startgame-Overlay sichtbar ist
    startOverlay.style.display = 'flex';
    
    // Initialize slider after the overlay is visible
    const updateSlider = initializeSlider(startOverlay);
    
    // If browser reflows/recalculates layout, reinitialize slider
    setTimeout(() => {
      if (updateSlider) updateSlider();
    }, 50);
  
    // Rückgabe eines Promise, das aufgelöst wird, wenn der Nutzer auf "Spiel Starten" klickt
    return new Promise(function(resolve) {
      const startBtn = startOverlay.querySelector('#start-game-btn');
      if (!startBtn) {
        console.error("Startgame-Button nicht gefunden!");
        resolve({});
        return;
      }
      
      // Ersetze den Button, um doppelte Listener zu vermeiden
      const newStartBtn = startBtn.cloneNode(true);
      startBtn.parentNode.replaceChild(newStartBtn, startBtn);
  
      newStartBtn.addEventListener('click', function() {
        const settings = {};
        const slider = startOverlay.querySelector('#slider');
        if (slider) {
          settings.sliderValue = slider.value;
        }
        // Weitere Elemente (Checkboxen, Dropdowns etc.) können hier ausgelesen werden
  
        // Blende das Overlay aus und löse das Promise auf
        startOverlay.style.display = 'none';
        resolve(settings);
      });
    });
  };
  
  console.log("Overlay main.js initialized - openOverlay function is available globally");
})();
