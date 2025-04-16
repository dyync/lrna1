/**
 * Phase 1: Match images to Bundesräte
 */
import { showSuccessAnimation, showFailureAnimation } from '../../../../_shared/utils/animations.js';

export function start(game) {
  // Set phase title
  game.setTitle(game.phases.phase1.title);
  
  // Create and initialize elements
  const images = createImages(game.bundesraete);
  const dropZones = getPlaceholders();
  
  // Store references
  game.elements.images = images;
  game.elements.dropZones = dropZones;
  
  // Make images draggable
  game.dragDropManager.createDraggable(
    'images',
    images, 
    {
      onDragStart: function() {
        // Bring dragged image to front
        TweenLite.set(this.target, { zIndex: 9999 });
        
        // Check if image is being pulled from a placeholder
        for (let zoneId in game.dragDropManager.state.occupiedZones) {
          if (game.dragDropManager.state.occupiedZones[zoneId] === this.target) {
            game.dragDropManager.state.occupiedZones[zoneId] = null;
            break;
          }
        }
      },
      
      onDrag: function() {
        const currentHitZone = game.dragDropManager.findClosestDropzone(
          this.target, 
          dropZones, 
          game.dragDropManager.state.occupiedZones
        );
        
        // Scale image based on whether it's over a dropzone
        if (currentHitZone) {
          const scaleRatio = 140 / 70; // Match placeholder size
          TweenLite.to(this.target, 0.3, { 
            scale: scaleRatio, 
            ease: Power2.easeOut 
          });
        } else {
          TweenLite.to(this.target, 0.3, { 
            scale: 1, 
            ease: Power2.easeOut 
          });
        }
      },
      
      onDragEnd: function() {
        const currentHitZone = game.dragDropManager.findClosestDropzone(
          this.target, 
          dropZones, 
          game.dragDropManager.state.occupiedZones
        );
        
        if (currentHitZone) {
          // Get positions
          const zoneRect = currentHitZone.getBoundingClientRect();
          const imgRect = this.target.getBoundingClientRect();
          
          // Calculate center offset
          const dx = (zoneRect.left + zoneRect.width / 2) - (imgRect.left + imgRect.width / 2);
          const dy = (zoneRect.top + zoneRect.height / 2) - (imgRect.top + imgRect.height / 2);
          
          // Scale factor
          const scaleRatio = 140 / 70;
          
          // Snap to position
          TweenLite.to(this.target, 0.3, { 
            x: this.x + dx, 
            y: this.y + dy, 
            scale: scaleRatio, 
            ease: Power2.easeOut,
            onComplete: () => {
              // Mark zone as occupied
              game.dragDropManager.state.occupiedZones[currentHitZone.id] = this.target;
              
              // Save references for validation
              this.target.currentPlaceholder = currentHitZone;
              this.target.currentCard = currentHitZone.closest('.infokarte');
              
              // Call placed callback
              onImagePlaced(game, this.target, currentHitZone);
            }
          });
        } else {
          // Return to origin position
          TweenLite.to(this.target, 0.5, { 
            x: 0, 
            y: 0, 
            scale: 1, 
            ease: Power2.easeInOut,
            zIndex: 1,
            onComplete: () => {
              // Reset references
              this.target.currentPlaceholder = null;
              this.target.currentCard = null;
              
              // Call the placed callback
              onImagePlaced(game, null, null);
            }
          });
        }
      }
    }
  );
  
  // Reset finish button
  game.setFinishButtonState(false);
}

export function validate(game) {
  let correctCount = 0;
  
  game.elements.images.forEach(function(image) {
    if (image.currentCard) {
      const isCorrect = checkCorrectPlacement(image.currentCard, image);
      
      if (isCorrect) {
        showSuccessAnimation(image);
        correctCount++;
      } else {
        showFailureAnimation(image, { x: 0, y: 0 }, function() {
          // Reset references
          image.currentPlaceholder = null;
          image.currentCard = null;
          
          // Ensure the occupied zones are properly cleared
          for (let zoneId in game.dragDropManager.state.occupiedZones) {
            if (game.dragDropManager.state.occupiedZones[zoneId] === image) {
              game.dragDropManager.state.occupiedZones[zoneId] = null;
            }
          }
          
          // Update button state
          const placedCount = countPlacedItems(game.elements.images);
          game.setFinishButtonState(placedCount === 7);
        });
      }
    }
  });
  
  return correctCount === 7;
}

export function end(game) {
  disableImageDragging(game);
}

// Helper functions
function createImages(bundesraete) {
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
    // Use the exact path as defined in data.js
    img.src = bundesrat.bildSrc;
    img.alt = bundesrat.altText;
    img.dataset.id = bundesrat.id;
    imageContainer.appendChild(img);
    images.push(img);
    console.log("Created image:", img.src);
  });
  
  return images;
}

function getPlaceholders() {
  // Get all placeholders
  const dropZones = document.querySelectorAll(".placeholder");
  
  // Initialize IDs if needed
  dropZones.forEach(function(zone, index) {
    if (!zone.id) {
      zone.id = "placeholder-" + (index + 1);
    }
  });
  
  return dropZones;
}

function onImagePlaced(game, image, placeholder) {
  const placedCount = countPlacedItems(game.elements.images);
  game.setFinishButtonState(placedCount === 7);
}

function countPlacedItems(items) {
  let placedCount = 0;
  items.forEach(item => {
    if (item.currentCard) {
      placedCount++;
    }
  });
  return placedCount;
}

function checkCorrectPlacement(card, image) {
  if (!card || !image) return false;
  
  // Compare image ID with card ID
  const imageId = parseInt(image.dataset.id);
  const cardId = parseInt(card.dataset.bundesratId);
  
  return imageId === cardId;
}

function disableImageDragging(game) {
  // Disable the image draggable
  game.dragDropManager.disableDraggable('images');
  
  // Process each correctly placed image
  game.elements.images.forEach(image => {
    if (image.currentCard && image.currentPlaceholder) {
      const placeholder = image.currentPlaceholder;
      
      // Clear the placeholder
      placeholder.innerHTML = '';
      
      // Create a clone of the image
      const clone = document.createElement('img');
      clone.src = image.src;
      clone.alt = image.alt;
      clone.style.width = '100%';
      clone.style.height = '100%';
      clone.style.objectFit = 'cover';
      
      // Add the clone to the placeholder
      placeholder.appendChild(clone);
      
      // Hide the original image
      image.style.display = 'none';
    }
  });
  
  // Hide the original image container
  const imageContainer = document.getElementById('image-container');
  if (imageContainer) {
    imageContainer.style.visibility = 'hidden';
  }
}