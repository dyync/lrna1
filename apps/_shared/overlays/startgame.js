/* apps/_shared/overlays/startgame.js */
export function initSlider() {
  console.log('Initializing new slider functionality based on the online example...');

  const startOverlay = document.querySelector('.overlay.startgame');
  if (!startOverlay) {
    console.error("Startgame-Overlay nicht gefunden.");
    return;
  }

  // Hole die benötigten Elemente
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

  // Füge den 'input'-Eventlistener hinzu, damit sich das Label kontinuierlich aktualisiert
  slider.addEventListener('input', updateSlider);

  // Initiales Update beim Laden des Overlays
  updateSlider();
}

console.log('startgame.js (Slider) module loaded');

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSlider);
} else {
  initSlider();
}