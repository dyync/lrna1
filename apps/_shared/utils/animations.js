/**
 * animations.js
 * Common animation utilities for games
 */

/**
 * Creates a green success border animation for an element
 * @param {HTMLElement} element - The element to animate
 * @param {number} duration - Duration in seconds (default: 0.2)
 * @param {number} delay - Delay before reverting in seconds (default: 0.6)
 */
export function showSuccessAnimation(element, duration = 0.2, delay = 0.6) {
  if (!element || !window.TweenLite) {
    console.warn("Cannot show success animation: missing element or TweenLite");
    return;
  }
  
  TweenLite.to(element, duration, { 
    border: "3px solid #3CB371", // Medium Sea Green
    boxSizing: "border-box",
    onComplete: function() {
      TweenLite.to(element, duration, {
        delay: delay,
        border: element.classList.contains("party-tag") || element.classList.contains("department-tag")
          ? "0.75px solid var(--color-dark-grey)" 
          : "0px solid transparent",
        ease: window.Power2 ? Power2.easeInOut : "power2.inOut"
      });
    }
  });
}

/**
 * Creates a failure animation with red border and return to origin
 * @param {HTMLElement} element - The element to animate
 * @param {Object} originalPosition - The original position {x: 0, y: 0}
 * @param {Function} onComplete - Callback function when animation completes
 */
export function showFailureAnimation(element, originalPosition, onComplete) {
  if (!element || !window.TweenLite) {
    console.warn("Cannot show failure animation: missing element or TweenLite");
    if (onComplete) onComplete();
    return;
  }
  
  const isPartyOrDeptTag = element.classList.contains("party-tag") || element.classList.contains("department-tag");
  
  // Red border flash
  TweenLite.to(element, 0.2, { 
    border: "3px solid #FF6347", // Tomato Red
    boxSizing: "border-box",
    onComplete: function() {
      // Remove border
      TweenLite.to(element, 0.2, {
        border: isPartyOrDeptTag ? "0.75px solid var(--color-dark-grey)" : "0px solid transparent",
        delay: 0.6,
        onComplete: function() {
          // Return to original position
          TweenLite.to(element, 0.5, { 
            x: originalPosition.x || 0, 
            y: originalPosition.y || 0, 
            scale: 1,
            ease: window.Power2 ? Power2.easeInOut : "power2.inOut",
            onComplete: onComplete
          });
        }
      });
    }
  });
}

/**
 * Creates a subtle pulse animation to highlight an element
 * @param {HTMLElement} element - The element to animate
 * @param {number} duration - Duration in seconds (default: 0.5)
 * @param {number} scale - Maximum scale (default: 1.05)
 */
export function pulseAnimation(element, duration = 0.5, scale = 1.05) {
  if (!element || !window.TweenLite) {
    console.warn("Cannot show pulse animation: missing element or TweenLite");
    return;
  }
  
  TweenLite.to(element, duration / 2, {
    scale: scale,
    ease: window.Power2 ? Power2.easeInOut : "power2.inOut",
    onComplete: function() {
      TweenLite.to(element, duration / 2, {
        scale: 1,
        ease: window.Power2 ? Power2.easeInOut : "power2.inOut"
      });
    }
  });
}

/**
 * Creates a fade in animation for an element
 * @param {HTMLElement} element - The element to animate
 * @param {number} duration - Duration in seconds (default: 0.5)
 * @param {Function} onComplete - Callback function when complete
 */
export function fadeIn(element, duration = 0.5, onComplete) {
  if (!element || !window.TweenLite) {
    console.warn("Cannot fade in: missing element or TweenLite");
    if (onComplete) onComplete();
    return;
  }
  
  // Set initial state
  TweenLite.set(element, { 
    opacity: 0,
    display: "block" 
  });
  
  // Animate
  TweenLite.to(element, duration, {
    opacity: 1,
    ease: window.Power2 ? Power2.easeInOut : "power2.inOut",
    onComplete: onComplete
  });
}

/**
 * Creates a fade out animation for an element
 * @param {HTMLElement} element - The element to animate
 * @param {number} duration - Duration in seconds (default: 0.5)
 * @param {Function} onComplete - Callback function when complete
 */
export function fadeOut(element, duration = 0.5, onComplete) {
  if (!element || !window.TweenLite) {
    console.warn("Cannot fade out: missing element or TweenLite");
    if (onComplete) onComplete();
    return;
  }
  
  TweenLite.to(element, duration, {
    opacity: 0,
    ease: window.Power2 ? Power2.easeInOut : "power2.inOut",
    onComplete: function() {
      element.style.display = "none";
      if (onComplete) onComplete();
    }
  });
}

/**
 * Creates a slide-in animation for an element
 * @param {HTMLElement} element - The element to animate
 * @param {string} direction - Direction to slide from ("left", "right", "top", "bottom")
 * @param {number} distance - Distance to slide in pixels (default: 100)
 * @param {number} duration - Duration in seconds (default: 0.5)
 * @param {Function} onComplete - Callback function when complete
 */
export function slideIn(element, direction = "right", distance = 100, duration = 0.5, onComplete) {
  if (!element || !window.TweenLite) {
    console.warn("Cannot slide in: missing element or TweenLite");
    if (onComplete) onComplete();
    return;
  }
  
  // Set initial position
  const initialProps = { 
    opacity: 0,
    display: "block"
  };
  
  switch (direction) {
    case "left":
      initialProps.x = -distance;
      break;
    case "right":
      initialProps.x = distance;
      break;
    case "top":
      initialProps.y = -distance;
      break;
    case "bottom":
      initialProps.y = distance;
      break;
  }
  
  TweenLite.set(element, initialProps);
  
  // Animate to final position
  TweenLite.to(element, duration, {
    x: 0,
    y: 0,
    opacity: 1,
    ease: window.Power2 ? Power2.easeOut : "power2.out",
    onComplete: onComplete
  });
}

/**
 * Creates a scale in animation for an element
 * @param {HTMLElement} element - The element to animate
 * @param {number} initialScale - Starting scale (default: 0.5)
 * @param {number} duration - Duration in seconds (default: 0.5)
 * @param {Function} onComplete - Callback function when complete
 */
export function scaleIn(element, initialScale = 0.5, duration = 0.5, onComplete) {
  if (!element || !window.TweenLite) {
    console.warn("Cannot scale in: missing element or TweenLite");
    if (onComplete) onComplete();
    return;
  }
  
  // Set initial state
  TweenLite.set(element, { 
    scale: initialScale,
    opacity: 0,
    display: "block" 
  });
  
  // Animate
  TweenLite.to(element, duration, {
    scale: 1,
    opacity: 1,
    ease: window.Power2 ? Power2.easeOut : "power2.out",
    onComplete: onComplete
  });
}