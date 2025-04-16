/**
 * Wirtschaftskreislauf - Main Game
 * A simple drag and drop game to learn about the economic cycle
 */
(function() {
    // Prevent multiple initialization
    if (window.wirtschaftskreislaufInitialized) {
      console.log("Wirtschaftskreislauf already initialized - skipping");
      return;
    }
    
    // Mark as initialized
    window.wirtschaftskreislaufInitialized = true;
    console.log("Initializing Wirtschaftskreislauf Game");
  
    // Flags for overlay usage - explicitly disable start overlay
    const useStartOverlay = false;  // No start overlay - start directly
    const useEndOverlay = true;     // Use endgame overlay
  
    // Game state variables
    let seconds = 0;
    let timerInterval = null;
    let correctCount = 0;
    let wrongCount = 0;
    let attempts = 0;
    let dragDropManager = null;
    
    // DOM Elements
    let flowTags = [];
    let dropZones = [];
    let finishButton = null;
    let timerElement = null;
  
    // Correct placements mapping
    const correctPlacements = {
      'payment-zone': 'Entlohnung',
      'factors-zone': 'Arbeit, Boden, Kapital',
      'spending-zone': 'Konsumausgaben',
      'goods-zone': 'Güter und Dienste'
    };
  
    // Timer functions
    function startTimer() {
      clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        seconds++;
        updateTimerDisplay();
      }, 1000);
    }
  
    function pauseTimer() {
      clearInterval(timerInterval);
    }
  
    function updateTimerDisplay() {
      if (!timerElement) return;
      
      const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
      const secs = String(seconds % 60).padStart(2, "0");
      timerElement.textContent = `${minutes}:${secs}`;
    }
  
    // Initialize the game
    function initGame() {
      console.log("Initializing Wirtschaftskreislauf Game");
      
      // Reset game state
      seconds = 0;
      correctCount = 0;
      wrongCount = 0;
      attempts = 0;
      
      // Get DOM elements
      flowTags = Array.from(document.querySelectorAll('.flow-tag'));
      dropZones = Array.from(document.querySelectorAll('.drop-zone'));
      finishButton = document.getElementById('finish-button');
      timerElement = document.getElementById('timer');
      
      // Reset UI
      updateTimerDisplay();
      
      // Remove any existing end overlay
      const existingOverlay = document.getElementById("end-screen");
      if (existingOverlay) {
        existingOverlay.remove();
      }
      
      // Reset flow tags
      flowTags.forEach(tag => {
        tag.style.transform = 'none';
        tag.currentDropzone = null;
      });
      
      // Initialize finish button
      if (finishButton) {
        // Clone to remove previous event listeners
        const newBtn = finishButton.cloneNode(true);
        finishButton.parentNode.replaceChild(newBtn, finishButton);
        finishButton = newBtn;
        finishButton.addEventListener('click', checkAllPlacements);
        finishButton.disabled = true;
      }
      
      // Create DragDropManager
      try {
        dragDropManager = new window.DragDropManager();
        setupDragAndDrop();
      } catch (error) {
        console.error("Error creating DragDropManager, attempting import:", error);
        const script = document.createElement('script');
        script.type = 'module';
        script.textContent = `
          import { DragDropManager } from '/apps/_shared/managers/dragDropManager.js';
          window.DragDropManager = DragDropManager;
          window.dispatchEvent(new Event('dragDropManagerLoaded'));
        `;
        document.head.appendChild(script);
      }
      
      window.addEventListener('dragDropManagerLoaded', () => {
        dragDropManager = new window.DragDropManager();
        setupDragAndDrop();
      }, { once: true });
    }
  
    function setupDragAndDrop() {
      if (!dragDropManager) {
        console.error("DragDropManager not available");
        return;
      }
      
      // Make flow tags draggable
      dragDropManager.createDraggable(
        'flow-tags',
        flowTags, 
        {
          onDragStart: function() {
            // Bring dragged tag to front
            TweenLite.set(this.target, { zIndex: 9999 });
            
            // Check if tag is being pulled from a dropzone
            for (let zoneId in dragDropManager.state.occupiedZones) {
              if (dragDropManager.state.occupiedZones[zoneId] === this.target) {
                dragDropManager.state.occupiedZones[zoneId] = null;
                break;
              }
            }
          },
          
          onDragEnd: function() {
            const currentDropzone = dragDropManager.findClosestDropzone(
              this.target,
              dropZones,
              dragDropManager.state.occupiedZones
            );
            
            if (currentDropzone) {
              // Get positions for smooth animation
              const zoneRect = currentDropzone.getBoundingClientRect();
              const tagRect = this.target.getBoundingClientRect();
              
              // Calculate center offset
              const dx = (zoneRect.left + zoneRect.width / 2) - (tagRect.left + tagRect.width / 2);
              const dy = (zoneRect.top + zoneRect.height / 2) - (tagRect.top + tagRect.height / 2);
              
              // Snap to position
              TweenLite.to(this.target, 0.3, {
                x: this.x + dx,
                y: this.y + dy,
                ease: Power2.easeOut,
                onComplete: () => {
                  // Mark dropzone as occupied
                  dragDropManager.state.occupiedZones[currentDropzone.id] = this.target;
                  
                  // Save references for validation
                  this.target.currentDropzone = currentDropzone;
                  
                  // Update finish button state
                  updateFinishButtonState();
                }
              });
            } else {
              // Return to origin position
              TweenLite.to(this.target, 0.5, {
                x: 0,
                y: 0,
                ease: Power2.easeInOut,
                onComplete: () => {
                  // Reset references
                  this.target.currentDropzone = null;
                  
                  // Update finish button state
                  updateFinishButtonState();
                }
              });
            }
          }
        }
      );
    }
  
    function updateFinishButtonState() {
      if (!finishButton) return;
      
      // Count occupied zones
      const occupiedZones = Object.values(dragDropManager.state.occupiedZones || {}).filter(tag => tag !== null).length;
      
      // Enable button if all zones are occupied
      finishButton.disabled = occupiedZones !== 4;
    }
  
    function checkAllPlacements() {
      correctCount = 0;
      wrongCount = 0;
      attempts++;
      
      // Check each placement
      flowTags.forEach(tag => {
        if (tag.currentDropzone) {
          const dropzoneId = tag.currentDropzone.id;
          const tagText = tag.textContent.trim();
          const isCorrect = correctPlacements[dropzoneId] === tagText;
          
          if (isCorrect) {
            showSuccessAnimation(tag);
            correctCount++;
          } else {
            showFailureAnimation(tag, { x: 0, y: 0 }, () => {
              // Reset references
              tag.currentDropzone = null;
              
              // Clear occupied zone
              for (let zoneId in dragDropManager.state.occupiedZones) {
                if (dragDropManager.state.occupiedZones[zoneId] === tag) {
                  dragDropManager.state.occupiedZones[zoneId] = null;
                }
              }
              
              // Update button state
              updateFinishButtonState();
            });
            
            wrongCount++;
          }
        }
      });
      
      // If all correct, finish the game
      if (correctCount === 4) {
        // Disable further dragging
        dragDropManager.disableDraggable('flow-tags');
        
        // Finish the game with a short delay
        setTimeout(() => finishGame(), 500);
      }
    }
  
    function showSuccessAnimation(element) {
      if (!element) return;
      
      // Create a green success border animation
      if (window.TweenLite) {
        TweenLite.to(element, 0.2, { 
          border: "3px solid #3CB371", // Medium Sea Green
          boxSizing: "border-box",
          onComplete: function() {
            TweenLite.to(element, 0.2, {
              delay: 0.6,
              border: "1px solid var(--color-dark-grey)",
              ease: window.Power2 ? Power2.easeInOut : "power2.inOut"
            });
          }
        });
      }
    }
  
    function showFailureAnimation(element, originalPosition, onComplete) {
      if (!element || !window.TweenLite) {
        if (onComplete) onComplete();
        return;
      }
      
      // Red border flash
      TweenLite.to(element, 0.2, { 
        border: "3px solid #FF6347", // Tomato Red
        boxSizing: "border-box",
        onComplete: function() {
          // Remove border
          TweenLite.to(element, 0.2, {
            border: "1px solid var(--color-dark-grey)",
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
  
    // Check if end overlay function is available, wait if needed
    function waitForOpenEndgameOverlay(callback) {
      if (typeof window.openEndgameOverlay === "function") {
        console.log("openEndgameOverlay is available");
        callback();
      } else {
        console.log("Waiting for openEndgameOverlay...");
        setTimeout(() => waitForOpenEndgameOverlay(callback), 100);
      }
    }
  
    function finishGame() {
      pauseTimer();
      const finalTime = timerElement ? timerElement.textContent : '00:00';
      
      const endgameConfig = {
        result: 'Geschafft 🎉',
        results: [
          { category: 'Richtige Zuordnungen', value: `${correctCount}/4` },
          { category: 'Falsche Versuche', value: wrongCount.toString() },
          { category: 'Versuche insgesamt', value: attempts.toString() },
          { category: 'Zeit', value: finalTime }
        ],
        onSend: function() {
          const message = {
            quizId: 'WIRTSCHAFTSKREISLAUF',
            Richtig: correctCount,
            Falsch: wrongCount,
            Versuche: attempts,
            Zeit: finalTime
          };
          console.log("Sending message:", message);
          window.parent.postMessage(message, "*");
        }
      };
  
      if (useEndOverlay) {
        waitForOpenEndgameOverlay(() => {
          window.openEndgameOverlay(endgameConfig).then(function(response) {
            if (response.action === "play-again") {
              resetGame();
            }
          });
        });
      } else {
        alert(`Spiel beendet.\nRichtige Zuordnungen: ${correctCount}/4\nFalsche Versuche: ${wrongCount}\nZeit: ${finalTime}`);
        resetGame();
      }
    }
  
    function resetGame() {
      // Clear timer
      pauseTimer();
      
      // Reinitialize game
      initGame();
      
      // Hide any start overlay if it exists
      const startOverlay = document.querySelector('.overlay.startgame');
      if (startOverlay) {
        startOverlay.style.display = 'none';
      }
      
      // Resume game immediately
      resumeGame();
    }
  
    function resumeGame() {
      startTimer();
    }
  
    function startOverlayHandler() {
      // Initialize game
      initGame();
      
      // Skip start overlay, just start the game
      if (useStartOverlay) {
        const overlayConfig = {
          title: "Wirtschaftskreislauf",
          description: "Ordne die Elemente den richtigen Stellen im Wirtschaftskreislauf zu."
        };
        window.openOverlay(overlayConfig).then(function(settings) {
          resumeGame();
        });
      } else {
        // Hide any start overlay
        const startOverlay = document.querySelector('.overlay.startgame');
        if (startOverlay) {
          startOverlay.style.display = 'none';
        }
        
        // Start the game directly
        resumeGame();
      }
    }
  
    // Initialize after DOM and overlays are loaded
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", startOverlayHandler);
    } else {
      startOverlayHandler();
    }
  
    // Export functions to global scope
    window.wirtschaftskreislaufGame = {
      finishGame: finishGame,
      resetGame: resetGame
    };
  })();