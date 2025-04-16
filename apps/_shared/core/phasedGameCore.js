/**
 * PhasedGameCore
 * Base class for games that are structured in phases
 */

export class PhasedGameCore {
  /**
   * Creates a new PhasedGameCore instance
   * @param {Object} config - Configuration object
   * @param {string} config.gameId - Unique identifier for the game
   * @param {string} config.gameTitle - Title of the game
   * @param {Object} config.phases - Phases configuration object
   * @param {Array} config.phaseOrder - Array of phase IDs in order
   * @param {Array} [config.counters] - Array of counter configurations
   */
  constructor(config) {
    // Game identification
    this.gameId = config.gameId;
    this.gameTitle = config.gameTitle;
    
    // Phases management
    this.phases = config.phases;
    this.phaseOrder = config.phaseOrder;
    this.currentPhase = null;
    this.phaseModules = {};
    
    // Game state
    this.status = "initialized";
    this.seconds = 0;
    this.timer = null;
    
    // Counters
    this.counters = {};
    this.counterTargets = {};
    if (config.counters) {
      config.counters.forEach(counter => {
        this.counters[counter.id] = counter.initialValue || 0;
      });
    }
    
    // Bind methods to preserve context
    this.startTimer = this.startTimer.bind(this);
    this.pauseTimer = this.pauseTimer.bind(this);
    this.onFinishButtonClick = this.onFinishButtonClick.bind(this);
  }
  
  /**
   * Sets the page title
   * @param {string} title - Title text to display
   */
  setTitle(title) {
    const titleElement = document.getElementById("title");
    if (titleElement) titleElement.textContent = title;
  }
  
  /**
   * Starts the game
   */
  start() {
    this.status = "started";
    this.startTimer();
    console.log(`Game ${this.gameId} started`);
  }
  
  /**
   * Starts the game timer
   */
  startTimer() {
    this.timer = setInterval(() => {
      this.seconds++;
    }, 1000);
  }
  
  /**
   * Pauses the game timer
   */
  pauseTimer() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }
  
  /**
   * Resets the game to initial state
   */
  reset() {
    this.seconds = 0;
    this.status = "initialized";
    
    // Reset counters
    Object.keys(this.counters).forEach(id => {
      const initialValue = this.getInitialCounterValue(id);
      this.counters[id] = initialValue;
    });
    
    console.log(`Game ${this.gameId} reset`);
  }
  
  /**
   * Gets the initial value for a counter
   * @param {string} id - Counter ID
   * @returns {number} - Initial value (defaults to 0)
   */
  getInitialCounterValue(id) {
    return 0;
  }
  
  /**
   * Registers a phase module
   * @param {string} id - Phase identifier
   * @param {Object} phaseModule - Phase module with start/validate/end methods
   */
  registerPhase(id, phaseModule) {
    this.phaseModules[id] = phaseModule;
  }
  
  /**
   * Starts a specific phase
   * @param {string} phaseId - Phase identifier
   */
  startPhase(phaseId) {
    console.log(`Starting phase: ${phaseId}`);
    
    // End current phase if there is one
    if (this.currentPhase && this.phaseModules[this.currentPhase].end) {
      this.phaseModules[this.currentPhase].end(this);
    }
    
    this.currentPhase = phaseId;
    
    // Start the new phase
    if (this.phaseModules[phaseId] && typeof this.phaseModules[phaseId].start === 'function') {
      this.phaseModules[phaseId].start(this);
    } else {
      console.error(`Phase ${phaseId} not found or does not have a start method`);
    }
  }
  
  /**
   * Validates the current phase
   * @returns {boolean} - True if phase validation succeeds
   */
  validateCurrentPhase() {
    if (!this.currentPhase || !this.phaseModules[this.currentPhase]) {
      return false;
    }
    
    if (typeof this.phaseModules[this.currentPhase].validate === 'function') {
      return this.phaseModules[this.currentPhase].validate(this);
    }
    
    return false;
  }
  
  /**
   * Gets the next phase in the phaseOrder array
   * @param {string} currentPhase - Current phase identifier
   * @returns {string|null} - Next phase identifier or null if no next phase
   */
  getNextPhase(currentPhase) {
    const currentIndex = this.phaseOrder.indexOf(currentPhase);
    if (currentIndex < 0 || currentIndex >= this.phaseOrder.length - 1) {
      return null;
    }
    
    return this.phaseOrder[currentIndex + 1];
  }
  
  /**
   * Sets a target value for a counter
   * @param {string} id - Counter identifier
   * @param {number} value - Target value
   */
  setTargetValue(id, value) {
    this.counterTargets[id] = value;
  }
  
  /**
   * Shows the start overlay
   * @returns {Promise<Object>} - Resolves when overlay is closed with settings
   */
  showStartOverlay() {
    return this.openOverlay({
      title: this.gameTitle,
      slider: { min: 1, max: 7, default: 7, step: 1, label: "Items per phase" }
    });
  }
  
  /**
   * Opens an overlay dialog
   * @param {Object} config - Overlay configuration
   * @returns {Promise<Object>} - Resolves when overlay is closed with result
   */
  openOverlay(config) {
    // If the overlay system is available, use it
    if (typeof window.openOverlay === 'function') {
      return window.openOverlay(config);
    }
    
    // Otherwise, use a simple fallback
    console.log("Opening overlay (fallback)", config);
    return Promise.resolve({});
  }
  
  /**
   * Opens the endgame overlay
   * @param {Object} config - Endgame overlay configuration
   * @returns {Promise<Object>} - Resolves when overlay is closed with result
   */
  openEndgameOverlay(config) {
    // If the endgame overlay system is available, use it
    if (typeof window.openEndgameOverlay === 'function') {
      return window.openEndgameOverlay(config);
    }
    
    // Otherwise, use a simple fallback
    console.log("Opening endgame overlay (fallback)", config);
    alert(`${config.result} Spiel beendet!`);
    return Promise.resolve({});
  }
  
  /**
   * Finishes the game
   */
  finishGame() {
    this.pauseTimer();
    this.status = "completed";
    
    const endgameConfig = {
      result: "Spiel beendet!",
      results: [
        { category: "Phasen abgeschlossen", value: `${this.phaseOrder.length}/${this.phaseOrder.length}` },
        { category: "Zeit", value: this.getFormattedTime() }
      ],
      onSend: () => {
        // Send game completion data to parent if in iframe
        window.parent.postMessage({
          quizId: this.gameId,
          completion: "complete",
          Zeit: this.getFormattedTime()
        }, "*");
      }
    };
    
    this.openEndgameOverlay(endgameConfig).then(response => {
      if (response && response.action === "play-again") {
        this.reset();
        this.showStartOverlay().then(() => {
          this.startPhase(this.phaseOrder[0]);
        });
      }
    });
  }
  
  /**
   * Gets a formatted time string (MM:SS)
   * @returns {string} - Formatted time
   */
  getFormattedTime() {
    const minutes = String(Math.floor(this.seconds / 60)).padStart(2, "0");
    const secs = String(this.seconds % 60).padStart(2, "0");
    return `${minutes}:${secs}`;
  }
  
  /**
   * Sets the state of the finish button
   * @param {boolean} enabled - Whether the button should be enabled
   */
  setFinishButtonState(enabled) {
    const finishButton = document.getElementById('finish-button');
    if (!finishButton) return;
    
    if (enabled) {
      finishButton.disabled = false;
      finishButton.style.backgroundColor = "#0077cc";
      finishButton.style.color = "white";
      finishButton.style.cursor = "pointer";
      finishButton.style.opacity = "1";
    } else {
      finishButton.disabled = true;
      finishButton.style.backgroundColor = "#cccccc";
      finishButton.style.color = "#666666";
      finishButton.style.cursor = "not-allowed";
      finishButton.style.opacity = "0.7";
    }
  }
  
  /**
   * Default handler for finish button clicks
   */
  onFinishButtonClick() {
    const currentPhase = this.currentPhase;
    
    if (currentPhase) {
      const success = this.validateCurrentPhase();
      
      if (success) {
        // If this is the last phase, finish the game
        if (currentPhase === this.phaseOrder[this.phaseOrder.length - 1]) {
          this.finishGame();
        } else {
          // Otherwise, move to the next phase
          const nextPhase = this.getNextPhase(currentPhase);
          if (nextPhase) {
            this.startPhase(nextPhase);
          }
        }
      }
    }
  }
}