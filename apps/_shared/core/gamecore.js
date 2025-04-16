/**
 * GameCore - Base framework for all educational games
 */
export class GameCore {
    constructor(config) {
      this.gameId = config.gameId || "unknown-game";
      this.gameTitle = config.gameTitle || "Unknown Game";
      
      // Game state
      this.status = "init"; // init, running, paused, completed
      this.seconds = 0;
      this.timerInterval = null;
      this.counters = {};
      this.targetValues = {};
      
      // Init DOM references
      this.timerElement = document.getElementById(config.timerElementId || "timer");
      this.endGameBtn = document.getElementById(config.endGameBtnId || "end-game-btn");
      
      // Set up event listeners
      if (this.endGameBtn) {
        this.endGameBtn.addEventListener("click", () => this.finishGame());
      }
      
      // Initialize counters from config
      if (config.counters) {
        config.counters.forEach(counter => {
          this.registerCounter(counter.id, counter.displayName, counter.initialValue || 0, counter.displayElementId);
        });
      }
      
      console.log(`GameCore initialized for: ${this.gameTitle}`);
    }
    
    // === Timer Functions ===
    startTimer() {
      this.timerInterval = setInterval(() => {
        this.seconds++;
        this.updateTimerDisplay();
      }, 1000);
    }
    
    pauseTimer() {
      clearInterval(this.timerInterval);
    }
    
    resetTimer() {
      this.seconds = 0;
      this.updateTimerDisplay();
    }
    
    updateTimerDisplay() {
      if (!this.timerElement) return;
      const minutes = String(Math.floor(this.seconds / 60)).padStart(2, "0");
      const secs = String(this.seconds % 60).padStart(2, "0");
      this.timerElement.textContent = `${minutes}:${secs}`;
    }
    
    // === Counter Functions ===
    registerCounter(id, displayName, initialValue = 0, displayElementId = null) {
      this.counters[id] = {
        value: initialValue,
        displayName: displayName,
        displayElement: displayElementId ? document.getElementById(displayElementId) : null
      };
      this.updateCounterDisplay(id);
    }
    
    incrementCounter(id, amount = 1) {
      if (!this.counters[id]) return;
      this.counters[id].value += amount;
      this.updateCounterDisplay(id);
      this.checkWinConditions();
    }
    
    setCounter(id, value) {
      if (!this.counters[id]) return;
      this.counters[id].value = value;
      this.updateCounterDisplay(id);
      this.checkWinConditions();
    }
    
    resetCounter(id) {
      if (!this.counters[id]) return;
      this.counters[id].value = 0;
      this.updateCounterDisplay(id);
    }
    
    updateCounterDisplay(id) {
      if (!this.counters[id] || !this.counters[id].displayElement) return;
      this.counters[id].displayElement.textContent = this.counters[id].value;
    }
    
    // === Game Control Functions ===
    start() {
      this.status = "running";
      this.startTimer();
    }
    
    pause() {
      this.status = "paused";
      this.pauseTimer();
    }
    
    resume() {
      this.status = "running";
      this.startTimer();
    }
    
    reset() {
      this.status = "init";
      this.pauseTimer();
      this.resetTimer();
      
      // Reset all counters
      Object.keys(this.counters).forEach(id => {
        this.resetCounter(id);
      });
      
      this.initGame(); // Game-specific initialization (to be overridden)
    }
    
    // === Overlay Integration ===
    showStartOverlay() {
      const overlayConfig = {
        title: this.gameTitle,
        slider: { min: 1, max: 100, default: this.getDefaultTargetValue(), step: 1 }
      };
      
      return openOverlay(overlayConfig).then(settings => {
        const targetValue = parseInt(settings.sliderValue, 10);
        this.setTargetValue('main', targetValue);
        
        const tsElem = document.getElementById("targetDisplay");
        if (tsElem) {
          tsElem.textContent = `Ziel: ${targetValue}`;
        }
        
        this.start();
      });
    }
    
    finishGame() {
      this.pauseTimer();
      this.status = "completed";
      
      const mainCounter = this.getMainCounter();
      const finalValue = mainCounter ? mainCounter.value : 0;
      const mainTarget = this.targetValues.main || 0;
      const isWin = finalValue >= mainTarget;
      
      const resultText = isWin ? "Geschafft 🎉" : "Verloren 😔";
      
      // Build results array for overlay
      const results = [];
      
      // Add all counters to results
      Object.keys(this.counters).forEach(id => {
        results.push({
          category: this.counters[id].displayName,
          value: this.counters[id].value.toString()
        });
      });
      
      // Add time
      const minutes = String(Math.floor(this.seconds / 60)).padStart(2, "0");
      const secs = String(this.seconds % 60).padStart(2, "0");
      const timeString = `${minutes}:${secs}`;
      
      results.push({
        category: "Zeit",
        value: timeString
      });
      
      const endgameConfig = {
        result: resultText,
        results: results,
        onSend: () => {
          // Build message with all counters and time
          const message = {
            quizId: this.gameId,
            Zeit: timeString
          };
          
          // Add all counters to message
          Object.keys(this.counters).forEach(id => {
            message[this.counters[id].displayName] = this.counters[id].value;
          });
          
          window.parent.postMessage(message, "*");
        }
      };
      
      openEndgameOverlay(endgameConfig).then(response => {
        if (response.action === "play-again") {
          this.reset();
          this.showStartOverlay();
        }
      });
    }
    
    // === Win Conditions ===
    setTargetValue(id, value) {
      this.targetValues[id] = value;
    }
    
    getDefaultTargetValue() {
      return 10; // Override in your game
    }
    
    getMainCounter() {
      // By default, return the first counter
      const keys = Object.keys(this.counters);
      return keys.length > 0 ? this.counters[keys[0]] : null;
    }
    
    checkWinConditions() {
      // Override in your game
      // Default implementation: check if main counter meets target
      const mainCounter = this.getMainCounter();
      if (mainCounter && mainCounter.value >= (this.targetValues.main || 0)) {
        this.finishGame();
      }
    }
    
    // === Game-Specific Methods (to be overridden) ===
    initGame() {
      // Initialize game-specific elements (override this)
      console.log("Base initGame called - override this method");
    }
  }