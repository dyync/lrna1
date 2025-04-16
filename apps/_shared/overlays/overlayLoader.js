/* apps/_shared/overlays/overlayLoader.js */

// Keep track of loaded overlays
const loadedOverlays = new Set();

// Helper function to transform old paths to new paths
function transformPath(oldPath) {
  if (!oldPath || typeof oldPath !== 'string') return oldPath;
  
  // Transform overlay script paths
  if (oldPath.includes('/overlays/') && !oldPath.includes('_shared')) {
    return oldPath.replace('/overlays/', '/apps/_shared/overlays/');
  }
  
  // Transform variables.css path
  if (oldPath.includes('/apps/_shared/variables.css')) {
    return oldPath.replace('/apps/_shared/variables.css', '/src/css/variables.css');
  }
  
  // Transform any other paths as needed
  if (oldPath.includes('../../variables.css')) {
    return oldPath.replace('../../variables.css', '/src/css/variables.css');
  }
  
  return oldPath;
}

export async function loadOverlay(filePath) {
  try {
    // Skip if already loaded
    if (loadedOverlays.has(filePath)) {
      console.log(`Overlay ${filePath} already loaded, skipping`);
      return;
    }
    
    // Transform path if needed (shouldn't be necessary, but just in case)
    const correctedPath = transformPath(filePath);
    
    // Extract overlay type from file path
    const overlayType = correctedPath.includes('startgame') ? 'startgame' : correctedPath.includes('endgame') ? 'endgame' : 'unknown';
    
    // Check if this overlay already exists in DOM
    const existingOverlay = document.querySelector(`.overlay.${overlayType}`);
    if (existingOverlay) {
      console.log(`Overlay ${overlayType} already exists, skipping creation`);
      loadedOverlays.add(correctedPath); // Mark as loaded
      return;
    }
    
    console.log(`Loading overlay from: ${correctedPath}`);
    const response = await fetch(correctedPath);
    if (!response.ok) {
      throw new Error(`Overlay-Datei konnte nicht geladen werden: ${correctedPath}`);
    }
    const html = await response.text();
    
    // Erstelle ein temporäres Element, um den HTML-Code zu parsen
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Fix any src or href attributes in the HTML before processing
    Array.from(tempDiv.querySelectorAll('[src], [href]')).forEach(el => {
      if (el.hasAttribute('src')) {
        el.setAttribute('src', transformPath(el.getAttribute('src')));
      }
      if (el.hasAttribute('href')) {
        el.setAttribute('href', transformPath(el.getAttribute('href')));
      }
    });
    
    // Extrahiere alle Skript-Tags
    const scripts = Array.from(tempDiv.getElementsByTagName('script'));
    
    // Falls ein <body> existiert, verwende dessen Inhalt, ansonsten den kompletten HTML-Code
    let content;
    const bodyElem = tempDiv.querySelector('body');
    if (bodyElem) {
      content = bodyElem.innerHTML;
    } else {
      content = tempDiv.innerHTML;
    }
    
    // Erstelle einen Container, der den Overlay-Inhalt hält
    const container = document.createElement('div');
    container.innerHTML = content;
    
    // Füge den Container in den Spielcontainer (.container) ein, falls vorhanden, sonst in den body
    const gameContainer = document.querySelector('.container');
    if (gameContainer) {
      gameContainer.insertAdjacentElement('beforeend', container);
    } else {
      document.body.insertAdjacentElement('beforeend', container);
    }
    
    // Lade und führe die Skripte aus
    for (const script of scripts) {
      const newScript = document.createElement('script');
      
      // Kopiere alle Attribute
      Array.from(script.attributes).forEach(attr => {
        newScript.setAttribute(attr.name, attr.value);
      });
      
      // Check if script has src attribute and transform it if needed
      const scriptSrc = script.getAttribute('src');
      if (scriptSrc) {
        // Transform old paths to new ones
        const newSrc = transformPath(scriptSrc);
        
        // Skip if script is already loaded
        if (document.querySelector(`script[src="${newSrc}"]`)) {
          console.log(`Script ${newSrc} already loaded, skipping`);
          continue;
        }
        
        // Set the transformed src
        newScript.src = newSrc;
      } else if (script.textContent) {
        // Wrap script content in IIFE to avoid variable redeclaration
        const originalContent = script.textContent;
        newScript.textContent = `(function() { ${originalContent} })();`;
      }
      
      // Füge das neue Script-Element ein
      document.body.appendChild(newScript);
    }
    
    console.log('Overlay loaded:', correctedPath);
    loadedOverlays.add(correctedPath); // Mark as loaded
  } catch (error) {
    console.error('Error loading overlay:', filePath, error);
  }
}

export async function loadAllOverlays() {
  try {
    // Check if we've already loaded all overlays
    if (window.allOverlaysLoaded) {
      console.log("All overlays already loaded");
      return true;
    }
    
    // Update paths to the new location
    await loadOverlay("/apps/_shared/overlays/startgame.html");
    await loadOverlay("/apps/_shared/overlays/endgame.html");
    
    // Mark as loaded
    window.allOverlaysLoaded = true;
    return true;
  } catch (error) {
    console.error("Error loading overlays:", error);
    return false;
  }
}

// Add a utility function to reset overlay buttons if needed
export function resetOverlayButtons() {
  // Find all buttons in overlays and reset them
  const overlayButtons = document.querySelectorAll('.overlay button');
  overlayButtons.forEach(button => {
    button.disabled = false;
  });
}