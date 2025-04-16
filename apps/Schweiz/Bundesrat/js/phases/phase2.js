/**
 * Phase 2: Match parties to Bundesräte
 */
import { showSuccessAnimation, showFailureAnimation } from '../../../../_shared/utils/animations.js';

export function start(game) {
  // Set phase title
  game.setTitle(game.phases.phase2.title);
  
  // Disable image dragging but keep images visible
  disableImageDragging(game);
  
  // Create party tags and get dropzones
  const partyTags = createPartyTags(game.parties);
  const partyDropzones = getPartyDropzones();
  
  // Store references
  game.elements.partyTags = partyTags;
  game.elements.partyDropzones = partyDropzones;
  
  // Make party tags draggable
  game.dragDropManager.createDraggable(
    'parties',
    partyTags, 
    {
      onDragStart: function() {
        // Bring dragged tag to front
        TweenLite.set(this.target, { zIndex: 9999 });
        
        // Check if tag is being pulled from a dropzone
        for (let zoneId in game.dragDropManager.state.occupiedZones) {
          if (game.dragDropManager.state.occupiedZones[zoneId] === this.target) {
            game.dragDropManager.state.occupiedZones[zoneId] = null;
            break;
          }
        }
      },
      
      onDragEnd: function() {
        const currentDropzone = game.dragDropManager.findClosestDropzone(
          this.target, 
          partyDropzones, 
          game.dragDropManager.state.occupiedZones
        );
        
        if (currentDropzone) {
          // Get positions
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
              game.dragDropManager.state.occupiedZones[currentDropzone.id] = this.target;
              
              // Save references for validation
              this.target.currentDropzone = currentDropzone;
              this.target.currentCard = currentDropzone.closest('.infokarte');
              
              // Call placed callback
              onPartyTagPlaced(game, this.target, currentDropzone);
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
              this.target.currentCard = null;
              
              // Call the placed callback
              onPartyTagPlaced(game, null, null);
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
  
  game.elements.partyTags.forEach(function(tag) {
    if (tag.currentCard) {
      const isCorrect = checkCorrectPartyPlacement(tag.currentCard, tag, game.bundesraete);
      
      if (isCorrect) {
        // Show success animation
        showSuccessAnimation(tag);
        correctCount++;
      } else {
        // Show failure animation
        showFailureAnimation(tag, { x: 0, y: 0 }, function() {
          // Reset references
          tag.currentDropzone = null;
          tag.currentCard = null;
          
          // Ensure the occupied zones are properly cleared
          for (let zoneId in game.dragDropManager.state.occupiedZones) {
            if (game.dragDropManager.state.occupiedZones[zoneId] === tag) {
              game.dragDropManager.state.occupiedZones[zoneId] = null;
            }
          }
          
          // Update button state
          const placedCount = countPlacedItems(game.elements.partyTags);
          game.setFinishButtonState(placedCount === 7);
        });
      }
    }
  });
  
  return correctCount === 7;
}

export function end(game) {
  disablePartyTagDragging(game);
}

// Helper functions
function createPartyTags(parties) {
  // Clear existing party tags array
  const partyTags = [];
  
  // First find the empty cell (contains drag-images)
  const emptyCell = document.querySelector(".empty-cell");
  if (!emptyCell) {
    console.error("Empty cell not found");
    return [];
  }
  
  // Create party container and place it in the empty cell
  const partyContainer = document.createElement("div");
  partyContainer.id = "party-container";
  partyContainer.className = "party-container";
  
  // Add the party container directly to the empty cell
  emptyCell.appendChild(partyContainer);
  
  // Create party tags
  // First row of party tags
  for (let i = 0; i < parties.length; i++) {
    const tag = document.createElement("div");
    tag.className = `party-tag party-tag-${parties[i]}`;
    tag.textContent = parties[i];
    partyContainer.appendChild(tag);
    partyTags.push(tag);
  }
  
  // Second row of party tags (same order)
  for (let i = 0; i < parties.length; i++) {
    const tag = document.createElement("div");
    tag.className = `party-tag party-tag-${parties[i]}`;
    tag.textContent = parties[i];
    partyContainer.appendChild(tag);
    partyTags.push(tag);
  }
  
  return partyTags;
}

function getPartyDropzones() {
  // Get all party dropzones
  const partyDropzones = Array.from(document.querySelectorAll(".partei"));
  
  // Add IDs to dropzones
  partyDropzones.forEach((zone, index) => {
    zone.id = `party-dropzone-${index + 1}`;
  });
  
  return partyDropzones;
}

function onPartyTagPlaced(game, tag, dropzone) {
  // Check if all party tags are placed and update button state
  const placedCount = countPlacedItems(game.elements.partyTags);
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

function checkCorrectPartyPlacement(card, partyTag, bundesraete) {
  if (!card || !partyTag) return false;
  
  // Find correct party for this Bundesrat
  const cardId = parseInt(card.dataset.bundesratId);
  const tagParty = partyTag.textContent.trim();
  
  // Find matching Bundesrat
  const bundesrat = bundesraete.find(b => b.id === cardId);
  if (!bundesrat) return false;
  
  // Compare parties
  return bundesrat.partei === tagParty;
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

function disablePartyTagDragging(game) {
  // Disable the party tag draggable
  game.dragDropManager.disableDraggable('parties');
  
  // Process each correctly placed party tag
  game.elements.partyTags.forEach(tag => {
    if (tag.currentCard && tag.currentDropzone) {
      const dropzone = tag.currentDropzone;
      
      // Clear the dropzone
      dropzone.innerHTML = '';
      
      // Create a clone of the tag
      const clone = document.createElement('div');
      clone.textContent = tag.textContent;
      clone.className = tag.className;
      
      // Add the clone to the dropzone
      dropzone.appendChild(clone);
      
      // Hide the original tag
      tag.style.display = 'none';
    }
  });
  
  // Remove the party container completely
  const partyContainer = document.getElementById('party-container');
  if (partyContainer) {
    partyContainer.remove();
  }
}