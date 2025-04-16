/**
 * Phase 3: Match departments to Bundesräte
 */
import { showSuccessAnimation, showFailureAnimation } from '../../../../_shared/utils/animations.js';

export function start(game) {
  // Set phase title
  game.setTitle(game.phases.phase3.title);
  
  // Disable party tag dragging
  disablePartyTagDragging(game);
  
  // Get all departments from bundesraete
  const departments = getDepartments(game.bundesraete);
  
  // Create department tags and get dropzones
  const departmentTags = createDepartmentTags(departments);
  const departmentDropzones = getDepartmentDropzones();
  
  // Store references
  game.elements.departmentTags = departmentTags;
  game.elements.departmentDropzones = departmentDropzones;
  
  // Make department tags draggable
  game.dragDropManager.createDraggable(
    'departments',
    departmentTags, 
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
          departmentDropzones, 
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
              onDepartmentTagPlaced(game, this.target, currentDropzone);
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
              onDepartmentTagPlaced(game, null, null);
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
  
  game.elements.departmentTags.forEach(function(tag) {
    if (tag.currentCard) {
      const isCorrect = checkCorrectDepartmentPlacement(tag.currentCard, tag, game.bundesraete);
      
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
          const placedCount = countPlacedItems(game.elements.departmentTags);
          game.setFinishButtonState(placedCount === 7);
        });
      }
    }
  });
  
  // If all correct, we'll finish the game in the BundesratGame class
  return correctCount === 7;
}

export function end(game) {
  // Nothing specific needed for the last phase
}

// Helper functions
function getDepartments(bundesraete) {
  // Get unique departments from bundesraete
  const uniqueDepartments = [...new Set(bundesraete.map(b => b.departement))];
  return uniqueDepartments;
}

function createDepartmentTags(departments) {
  // Create department tags array
  const departmentTags = [];
  
  // First find the empty cell
  const emptyCell = document.querySelector(".empty-cell");
  if (!emptyCell) {
    console.error("Empty cell not found");
    return [];
  }
  
  // Create department container and place it in the empty cell
  const departmentContainer = document.createElement("div");
  departmentContainer.id = "department-container";
  departmentContainer.className = "department-container";
  
  // Create two rows with different column counts
  const topRow = document.createElement("div");
  topRow.className = "department-top-row";
  
  const bottomRow = document.createElement("div");
  bottomRow.className = "department-bottom-row";
  
  departmentContainer.appendChild(topRow);
  departmentContainer.appendChild(bottomRow);
  
  // Add the department container directly to the empty cell
  emptyCell.appendChild(departmentContainer);
  
  // Add first 4 to top row
  for (let i = 0; i < 4; i++) {
    if (i < departments.length) {
      const tag = createDepartmentTag(departments[i]);
      topRow.appendChild(tag);
      departmentTags.push(tag);
    }
  }
  
  // Add remaining 3 to bottom row
  for (let i = 4; i < 7; i++) {
    if (i < departments.length) {
      const tag = createDepartmentTag(departments[i]);
      bottomRow.appendChild(tag);
      departmentTags.push(tag);
    }
  }
  
  return departmentTags;
}

function createDepartmentTag(dept) {
  const tag = document.createElement("div");
  tag.className = "department-tag";
  tag.textContent = dept;
  return tag;
}

function getDepartmentDropzones() {
  // Get all department dropzones
  const departmentDropzones = Array.from(document.querySelectorAll(".departement"));
  
  // Add IDs to dropzones
  departmentDropzones.forEach((zone, index) => {
    zone.id = `department-dropzone-${index + 1}`;
  });
  
  return departmentDropzones;
}

function onDepartmentTagPlaced(game, tag, dropzone) {
  // Check if all department tags are placed and update button state
  const placedCount = countPlacedItems(game.elements.departmentTags);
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

function checkCorrectDepartmentPlacement(card, departmentTag, bundesraete) {
  if (!card || !departmentTag) return false;
  
  // Find correct department for this Bundesrat
  const cardId = parseInt(card.dataset.bundesratId);
  const tagDepartment = departmentTag.textContent.trim();
  
  // Find matching Bundesrat
  const bundesrat = bundesraete.find(b => b.id === cardId);
  if (!bundesrat) return false;
  
  // Compare departments
  return bundesrat.departement === tagDepartment;
}

function disablePartyTagDragging(game) {
  // Disable party tag draggable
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
  
  // Make the empty cell visible again for department tags
  const emptyCell = document.querySelector(".empty-cell");
  if (emptyCell) {
    emptyCell.style.visibility = 'visible';
  }
}