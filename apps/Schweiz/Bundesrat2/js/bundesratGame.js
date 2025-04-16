/**
 * BundesratGame
 * 
 * Main game class for the Bundesrat Matching Game
 * Extends PhasedGameCore from the shared framework
 */
import { PhasedGameCore } from '../../../_shared/core/phasedGameCore.js';
import { DragDropManager } from '../../../_shared/managers/dragDropManager.js';
import { bundesraete, parties, phases } from './data.js';

// Import phase modules
import * as Phase1 from './phases/phase1.js';
import * as Phase2 from './phases/phase2.js';
import * as Phase3 from './phases/phase3.js';

export class BundesratGame extends PhasedGameCore {
  constructor() {
    super({
      gameId: 'bundesrat-game',
      gameTitle: 'Bundesräte – Drag & Drop',
      phases: phases,
      phaseOrder: ['phase1', 'phase2', 'phase3'],
      counters: [
        {
          id: 'correctMatches',
          displayName: 'Richtige Zuordnungen',
          initialValue: 0
        }
      ]
    });
    
    // Game-specific properties
    this.bundesraete = bundesraete;
    this.parties = parties;
    this.elements = {
      images: [],
      partyTags: [],
      departmentTags: []
    };
    
    // Add incorrect attempts counter
    this.incorrectAttempts = 0;

    // Create drag & drop manager
    this.dragDropManager = new DragDropManager();
    
    // Set up finish button
    this.finishButton = document.getElementById('finish-button');
    if (this.finishButton) {
      // Remove any existing listeners
      const newBtn = this.finishButton.cloneNode(true);
      this.finishButton.parentNode.replaceChild(newBtn, this.finishButton);
      this.finishButton = newBtn;
      
      // Add the new listener
      this.finishButton.addEventListener('click', this.onFinishButtonClick.bind(this));
    }
  }
  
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
      } else {
        // Increment the incorrect attempts counter if validation fails
        this.incorrectAttempts++;
        console.log(`Incorrect attempt! Total: ${this.incorrectAttempts}`);
      }
    }
  }
  
  async initGame() {
    console.log("Initializing BundesratGame");
    
    // Initialize cards - DO THIS FIRST to make images visible from the start
    this.initializeCards();
    
    // Load initial images for phase 1 - make them visible behind overlay
    await this.preloadPhase1Images();
    
    // Register phases
    this.registerPhase('phase1', Phase1);
    this.registerPhase('phase2', Phase2);
    this.registerPhase('phase3', Phase3);
    
    // Wait for openOverlay to be available
    this.waitForOverlay();
  }
  
  // Preload images for phase 1
  async preloadPhase1Images() {
    console.log("Preloading Phase 1 images");
    try {
      // Create images for Phase 1 (similar to what Phase1.start does)
      const images = this.createImages(this.bundesraete);
      this.elements.images = images;
      
      // Make image container visible
      const imageContainer = document.getElementById('image-container');
      if (imageContainer) {
        imageContainer.style.display = 'flex';
      }
    } catch (error) {
      console.error("Error preloading images:", error);
    }
  }
  
  // Helper method to create images (copied from Phase1)
  createImages(bundesraete) {
    // Get image container
    const imageContainer = document.getElementById("image-container");
    if (!imageContainer) {
      console.error("Image container not found");
      return [];
    }
    
    // Clear existing content
    imageContainer.innerHTML = '';
    
    // Create images
    const images = [];
    const shuffledBundesraete = [...bundesraete].sort(() => Math.random() - 0.5);
    
    shuffledBundesraete.forEach(bundesrat => {
      const img = document.createElement("img");
      img.src = bundesrat.bildSrc;
      img.alt = bundesrat.altText;
      img.dataset.id = bundesrat.id;
      imageContainer.appendChild(img);
      images.push(img);
    });
    
    return images;
  }
  
  waitForOverlay(attempts = 0) {
    if (attempts > 20) {
      console.error("Could not find openOverlay function after multiple attempts. Starting game anyway.");
      this.start();
      this.startPhase('phase1');
      return;
    }
    
    if (typeof window.openOverlay === 'function') {
      console.log("openOverlay function found, showing start overlay");
      this.startOverlayHandler();
    } else {
      console.log(`Waiting for openOverlay function (attempt ${attempts + 1})...`);
      setTimeout(() => this.waitForOverlay(attempts + 1), 100);
    }
  }
  
  startOverlayHandler() {
    console.log("Starting overlay handler");
    
    // Create a simple overlay config without slider
    const overlayConfig = {
      title: "Bundesrat"
      // Explicitly not including a slider property
    };
    
    try {
      // Override the slider functionality before opening the overlay
      this.prepareDOMForNoSlider();
      
      // Open the overlay
      window.openOverlay(overlayConfig).then((settings) => {
        console.log("Start overlay closed, starting game");
        
        // Start the game
        this.start();
        this.startPhase('phase1');
      }).catch(error => {
        console.error("Error with start overlay:", error);
        // Fallback: start game anyway
        this.start();
        this.startPhase('phase1');
      });
      
    } catch (error) {
      console.error("Error opening overlay:", error);
      // Fallback: start game anyway
      this.start();
      this.startPhase('phase1');
    }
  }
  
  // Prepare the DOM for hiding the slider before the overlay opens
  prepareDOMForNoSlider() {
    // Create and inject custom CSS to hide slider elements
    const style = document.createElement('style');
    style.textContent = `
      .overlay.startgame .slider-container,
      .overlay.startgame .overlay-section.slider,
      .overlay.startgame #slider-label,
      .overlay.startgame #slider-value-container,
      .overlay.startgame #targetScoreDisplay,
      .overlay.startgame .slider-thumb-label {
        display: none !important;
      }
      
      /* Add some spacing where the slider was */
      .overlay.startgame .overlay-content {
        padding-bottom: 20px;
      }
    `;
    document.head.appendChild(style);
    console.log("Custom CSS added to hide slider elements");
  }
  
  initializeCards() {
    // Randomize order for cards
    const shuffledCardIndices = [...this.bundesraete].sort(() => Math.random() - 0.5);
    
    for (let i = 1; i <= 7; i++) {
      const card = document.getElementById(`card-${i}`);
      if (!card) {
        console.error(`Card #${i} not found`);
        continue;
      }
      
      const bundesrat = shuffledCardIndices[i-1];
      
      const nameSpan = card.querySelector(".name");
      if (nameSpan) nameSpan.textContent = bundesrat.name;
      
      card.dataset.bundesratId = bundesrat.id;
      
      const parteiSpan = card.querySelector(".partei");
      if (parteiSpan) parteiSpan.textContent = "Partei";
      
      const departmentSpan = card.querySelector(".departement");
      if (departmentSpan) departmentSpan.textContent = "Departement";
      
      const infoSpan = card.querySelector(".departement-info");
      if (infoSpan) infoSpan.textContent = "Info";
    }
  }
  
  reset() {
    super.reset();
    this.incorrectAttempts = 0;
  }
  
  // Override default finishGame to customize endgame overlay
  finishGame() {
    this.pauseTimer();
    this.status = "completed";
    
    // Show endgame overlay
    const endgameConfig = {
      result: "Spiel beendet!",
      results: [
        { category: "Phasen abgeschlossen", value: "3/3" },
        { category: "Zeit", value: this.getFormattedTime() },
        { category: "Fehlerhafte Versuche", value: this.incorrectAttempts.toString() }
      ],
      onSend: () => {
        // Send game completion data to parent if in iframe
        window.parent.postMessage({
          quizId: this.gameId,
          completion: "complete",
          Zeit: this.getFormattedTime(),
          FehlerVersuche: this.incorrectAttempts
        }, "*");
      }
    };
    
    // Use the shared overlay system
    if (typeof window.openEndgameOverlay === 'function') {
      window.openEndgameOverlay(endgameConfig).then(response => {
        if (response && response.action === "play-again") {
          this.reset();
          this.startOverlayHandler();
        }
      });
    } else {
      console.error("openEndgameOverlay function not found. Make sure the overlay system is properly loaded.");
      alert("Game completed!");
    }
  }
}

// Initialize the game
const game = new BundesratGame();
game.initGame();
console.log("Game initialized");