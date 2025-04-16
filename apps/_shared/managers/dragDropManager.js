/**
 * DragDropManager
 * Manages drag and drop functionality across different elements
 */

export class DragDropManager {
    /**
     * Creates a new DragDropManager instance
     */
    constructor() {
      this.state = {
        occupiedZones: {},
        draggables: {}
      };
    }
    
    /**
     * Creates a draggable instance for elements
     * @param {string} id - Identifier for this draggable group
     * @param {Array} elements - Elements to make draggable
     * @param {Object} options - Draggable options
     * @returns {Object} - The created draggable instance
     */
    createDraggable(id, elements, options = {}) {
      console.log(`Creating draggable for '${id}' with ${elements.length} elements`);
      
      if (!window.Draggable) {
        console.error("GSAP Draggable not found");
        return null;
      }
      
      // Default options
      const defaultOptions = {
        bounds: document.body,
        type: "x,y",
        edgeResistance: 0.65,
        throwProps: true,
        onDragStart: function() {},
        onDrag: function() {},
        onDragEnd: function() {}
      };
      
      // Merge options
      const mergedOptions = { ...defaultOptions, ...options };
      
      // Create draggable
      const draggableInstance = Draggable.create(elements, mergedOptions);
      
      // Store reference
      this.state.draggables[id] = draggableInstance;
      
      return draggableInstance;
    }
    
    /**
     * Disables a draggable instance
     * @param {string} id - Identifier for the draggable group to disable
     */
    disableDraggable(id) {
      console.log(`Disabling draggable '${id}'`);
      
      const instance = this.state.draggables[id];
      if (!instance) {
        console.warn(`No draggable found with id '${id}'`);
        return;
      }
      
      // Handle array of instances
      if (Array.isArray(instance)) {
        instance.forEach(inst => {
          if (inst && typeof inst.kill === 'function') {
            inst.kill();
          }
        });
      } 
      // Handle single instance
      else if (typeof instance.kill === 'function') {
        instance.kill();
      }
      
      // Remove from state
      delete this.state.draggables[id];
    }
    
    /**
     * Finds the closest dropzone to an element
     * @param {HTMLElement} element - The element to check
     * @param {Array|NodeList} dropzones - Array of potential dropzones
     * @param {Object} occupiedZones - Object tracking which zones are occupied
     * @returns {HTMLElement|null} - The closest dropzone or null
     */
    findClosestDropzone(element, dropzones, occupiedZones = this.state.occupiedZones) {
      let closestZone = null;
      let closestDistance = Infinity;
      
      // Convert NodeList to Array if needed
      const zones = Array.from(dropzones);
      
      zones.forEach(zone => {
        // Skip if zone is occupied by another element
        if (occupiedZones[zone.id] && occupiedZones[zone.id] !== element) {
          return;
        }
        
        if (this.hitTest(element, zone, "50%")) {
          const distance = this.calculateDistance(element, zone);
          
          if (distance < closestDistance) {
            closestDistance = distance;
            closestZone = zone;
          }
        }
      });
      
      return closestZone;
    }
    
    /**
     * Tests if two elements are overlapping
     * @param {HTMLElement} el1 - First element
     * @param {HTMLElement} el2 - Second element
     * @param {string} threshold - Overlap threshold (e.g. "50%")
     * @returns {boolean} - True if elements overlap
     */
    hitTest(el1, el2, threshold = "50%") {
      if (!window.Draggable || !Draggable.hitTest) {
        // Fallback hit test if GSAP is unavailable
        const rect1 = el1.getBoundingClientRect();
        const rect2 = el2.getBoundingClientRect();
        
        return !(
          rect1.right < rect2.left || 
          rect1.left > rect2.right || 
          rect1.bottom < rect2.top || 
          rect1.top > rect2.bottom
        );
      }
      
      // Use GSAP's hitTest if available
      return Draggable.hitTest(el1, el2, threshold);
    }
    
    /**
     * Calculates the distance between the centers of two elements
     * @param {HTMLElement} el1 - First element
     * @param {HTMLElement} el2 - Second element
     * @returns {number} - Distance in pixels
     */
    calculateDistance(el1, el2) {
      const rect1 = el1.getBoundingClientRect();
      const rect2 = el2.getBoundingClientRect();
      
      const center1 = {
        x: rect1.left + rect1.width / 2,
        y: rect1.top + rect1.height / 2
      };
      
      const center2 = {
        x: rect2.left + rect2.width / 2,
        y: rect2.top + rect2.height / 2
      };
      
      return Math.sqrt(
        Math.pow(center1.x - center2.x, 2) + 
        Math.pow(center1.y - center2.y, 2)
      );
    }
    
    /**
     * Snaps an element to a target zone
     * @param {HTMLElement} element - Element to snap
     * @param {HTMLElement} zone - Zone to snap to
     * @param {Object} options - Options for snapping
     * @returns {Promise} - Resolves when animation is complete
     */
    snapElementToZone(element, zone, options = {}) {
      return new Promise((resolve) => {
        const draggable = this.getDraggableForElement(element);
        if (!draggable) {
          console.warn("No draggable found for element:", element);
          resolve(false);
          return;
        }
        
        const zoneRect = zone.getBoundingClientRect();
        const elemRect = element.getBoundingClientRect();
        
        // Calculate center offset
        const dx = (zoneRect.left + zoneRect.width / 2) - (elemRect.left + elemRect.width / 2);
        const dy = (zoneRect.top + zoneRect.height / 2) - (elemRect.top + elemRect.height / 2);
        
        const defaultOptions = {
          duration: 0.3,
          scale: options.scale || 1,
          ease: window.Power2 ? Power2.easeOut : "power2.out"
        };
        
        const tweenOptions = { ...defaultOptions, ...options };
        
        // Add x and y to tween options
        tweenOptions.x = draggable.x + dx;
        tweenOptions.y = draggable.y + dy;
        
        // Add onComplete callback
        const originalOnComplete = tweenOptions.onComplete;
        tweenOptions.onComplete = function() {
          if (originalOnComplete) originalOnComplete.call(this);
          resolve(true);
        };
        
        // Start the tween
        TweenLite.to(element, tweenOptions.duration, tweenOptions);
      });
    }
    
    /**
     * Returns an element to its original position
     * @param {HTMLElement} element - Element to return
     * @param {Object} options - Options for the return animation
     * @returns {Promise} - Resolves when animation is complete
     */
    returnElementToOrigin(element, options = {}) {
      return new Promise((resolve) => {
        const defaultOptions = {
          duration: 0.5,
          x: 0,
          y: 0,
          scale: 1,
          ease: window.Power2 ? Power2.easeInOut : "power2.inOut",
          zIndex: 1
        };
        
        const tweenOptions = { ...defaultOptions, ...options };
        
        // Add onComplete callback
        const originalOnComplete = tweenOptions.onComplete;
        tweenOptions.onComplete = function() {
          if (originalOnComplete) originalOnComplete.call(this);
          resolve(true);
        };
        
        // Start the tween
        TweenLite.to(element, tweenOptions.duration, tweenOptions);
      });
    }
    
    /**
     * Gets the draggable instance for an element
     * @param {HTMLElement} element - Element to find draggable for
     * @returns {Object|null} - Draggable instance or null
     */
    getDraggableForElement(element) {
      for (const id in this.state.draggables) {
        const instance = this.state.draggables[id];
        
        if (Array.isArray(instance)) {
          for (let i = 0; i < instance.length; i++) {
            if (instance[i].target === element) {
              return instance[i];
            }
          }
        } else if (instance.target === element) {
          return instance;
        }
      }
      
      return null;
    }
  }