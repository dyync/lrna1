// Array aller verfügbarer Flaggen.
// Array aller verfügbarer Länderflaggen.
const flaggenList = [
  { abbr: "AL", name: "Albanien", colors: ["var(--color-red-top)", "var(--color-grey-bottom)"] },
  { abbr: "AD", name: "Andorra", colors: ["var(--color-yellow-top)", "var(--color-red-bottom)"] },
  { abbr: "AZ", name: "Aserbaidschan", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "AM", name: "Armenien", colors: ["var(--color-red-top)", "var(--color-yellow-bottom)"] },
  { abbr: "BY", name: "Belarus", colors: ["var(--color-red-top)", "var(--color-green-bottom)"] },
  { abbr: "BE", name: "Belgien", colors: ["var(--color-grey-top)", "var(--color-yellow-bottom)"] },
  { abbr: "BA", name: "Bosnien und Herzegowina", colors: ["var(--color-blue-top)", "var(--color-yellow-bottom)"] },
  { abbr: "BG", name: "Bulgarien", colors: ["var(--color-green-top)", "var(--color-red-bottom)"] },
  { abbr: "DK", name: "Dänemark", colors: ["var(--color-red-top)", "var(--color-grey-bottom)"] },
  { abbr: "DE", name: "Deutschland", colors: ["var(--color-red-top)", "var(--color-yellow-bottom)"] },
  { abbr: "EE", name: "Estland", colors: ["var(--color-blue-top)", "var(--color-grey-bottom)"] },
  { abbr: "FI", name: "Finnland", colors: ["var(--color-grey-top)", "var(--color-blue-bottom)"] },
  { abbr: "FR", name: "Frankreich", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "GE", name: "Georgien", colors: ["var(--color-grey-top)", "var(--color-red-bottom)"] },
  { abbr: "GR", name: "Griechenland", colors: ["var(--color-blue-top)", "var(--color-grey-bottom)"] },
  { abbr: "IE", name: "Irland", colors: ["var(--color-green-top)", "var(--color-yellow-bottom)"] },
  { abbr: "IS", name: "Island", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "IT", name: "Italien", colors: ["var(--color-green-top)", "var(--color-red-bottom)"] },
  { abbr: "KZ", name: "Kasachstan", colors: ["var(--color-blue-top)", "var(--color-yellow-bottom)"] },
  { abbr: "HR", name: "Kroatien", colors: ["var(--color-red-top)", "var(--color-blue-bottom)"] },
  { abbr: "LV", name: "Lettland", colors: ["var(--color-red-top)", "var(--color-grey-bottom)"] },
  { abbr: "LI", name: "Liechtenstein", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "LT", name: "Litauen", colors: ["var(--color-yellow-top)", "var(--color-green-bottom)"] },
  { abbr: "LU", name: "Luxemburg", colors: ["var(--color-red-top)", "var(--color-blue-bottom)"] },
  { abbr: "MT", name: "Malta", colors: ["var(--color-grey-top)", "var(--color-red-bottom)"] },
  { abbr: "MC", name: "Monaco", colors: ["var(--color-red-top)", "var(--color-grey-bottom)"] },
  { abbr: "ME", name: "Montenegro", colors: ["var(--color-red-top)", "var(--color-yellow-bottom)"] },
  { abbr: "NL", name: "Niederlande", colors: ["var(--color-red-top)", "var(--color-blue-bottom)"] },
  { abbr: "MK", name: "Nordmazedonien", colors: ["var(--color-red-top)", "var(--color-yellow-bottom)"] },
  { abbr: "NO", name: "Norwegen", colors: ["var(--color-red-top)", "var(--color-blue-bottom)"] },
  { abbr: "PL", name: "Polen", colors: ["var(--color-grey-top)", "var(--color-red-bottom)"] },
  { abbr: "PT", name: "Portugal", colors: ["var(--color-green-top)", "var(--color-red-bottom)"] },
  { abbr: "RO", name: "Rumänien", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "RU", name: "Russland", colors: ["var(--color-grey-top)", "var(--color-red-bottom)"] },
  { abbr: "SM", name: "San Marino", colors: ["var(--color-grey-top)", "var(--color-blue-bottom)"] },
  { abbr: "SE", name: "Schweden", colors: ["var(--color-blue-top)", "var(--color-yellow-bottom)"] },
  { abbr: "CH", name: "Schweiz", colors: ["var(--color-red-top)", "var(--color-grey-bottom)"] },
  { abbr: "RS", name: "Serbien", colors: ["var(--color-red-top)", "var(--color-blue-bottom)"] },
  { abbr: "SK", name: "Slowakei", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "SI", name: "Slowenien", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "ES", name: "Spanien", colors: ["var(--color-red-top)", "var(--color-yellow-bottom)"] },
  { abbr: "CZ", name: "Tschechien", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "TR", name: "Türkei", colors: ["var(--color-red-top)", "var(--color-grey-bottom)"] },
  { abbr: "UA", name: "Ukraine", colors: ["var(--color-blue-top)", "var(--color-yellow-bottom)"] },
  { abbr: "VA", name: "Vatikanstadt", colors: ["var(--color-yellow-top)", "var(--color-grey-bottom)"] },
  { abbr: "GB", name: "Vereinigtes Königreich", colors: ["var(--color-blue-top)", "var(--color-red-bottom)"] },
  { abbr: "CY", name: "Zypern", colors: ["var(--color-grey-top)", "var(--color-yellow-bottom)"] }
];



// Timer-Variablen
let seconds = 0;
let timerInterval = null;

// Quiz-Variablen
let score = 0;                   // Aktuelle Punktzahl
let currentShuffle = [];         // Zufällige Reihenfolge aller Indizes
let currentShuffleIndex = 0;     // Aktuelle Position in der Shuffle
let currentIndex = -1;           // Index des angezeigten flaggens
let targetScore = 0;             // Zielpunktzahl, vom Startgame-Overlay eingegeben

// DOM-Elemente
const flaggenImage  = document.getElementById("flaggenImage");
const scoreDisplay  = document.getElementById("score");
const tagsContainer = document.getElementById("tagsContainer");
const timerElement  = document.getElementById("timer");
const endGameBtn    = document.getElementById("end-game-btn");

if (endGameBtn) {
  endGameBtn.addEventListener("click", function() {
    finishGame();
  });
}


/** Initialisiert das Spiel (ohne den Timer zu starten) und baut die Spieloberfläche auf.  
 * Dadurch wird das Spiel im Hintergrund bereits vollständig gerendert und ist sichtbar.
 */
function initGame() {
  // Score und Timer zurücksetzen
  score = 0;
  seconds = 0;
  scoreDisplay.textContent = score;
  updateTimerDisplay();

  // Buttons erstellen, Runde vorbereiten und erstes flaggen anzeigen
  createTagButtons();
  startNewRound();
  showNextflaggen();
}

/** Startet das Spiel (z. B. den Timer), nachdem der Benutzer im Overlay auf "Spiel Starten" klickt. */
function resumeGame() {
  startTimer();
  // Hier können zusätzlich interaktive Elemente freigegeben werden,
  // z. B. indem eine CSS-Klasse entfernt wird, die pointer-events deaktiviert.
}

/** Timer starten */
function startTimer() {
  timerInterval = setInterval(() => {
    seconds++;
    updateTimerDisplay();
  }, 1000);
}

/** Timer zurücksetzen (Sekunden = 0) */
function resetTimer() {
  seconds = 0;
  updateTimerDisplay();
}

/** Aktualisiert die Timer-Anzeige (mm:ss) */
function updateTimerDisplay() {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  timerElement.textContent = `${minutes}:${secs}`;
}

/** Erzeugt Buttons für alle Flaggen */
function createTagButtons() {
  tagsContainer.innerHTML = ""; // Vorherige Buttons entfernen
  flaggenList.forEach(item => {
    const btn = document.createElement("button");
    btn.textContent = item.name;
    btn.classList.add("tag-button");
    
    item.buttonElement = btn; // Für später speichern
    
    btn.addEventListener("click", () => {
      checkAnswer(btn, item.name);
    });
    
    tagsContainer.appendChild(btn);
  });
}

/** Bereitet eine neue Runde vor: Shuffelt die Indizes */
function startNewRound() {
  const indices = flaggenList.map((_, i) => i);
  // Fisher-Yates-Shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const rand = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[rand]] = [indices[rand], indices[i]];
  }
  
  currentShuffle = indices;
  currentShuffleIndex = 0;
}

/** Zeigt das nächste flaggen an */
function showNextflaggen() {
  if (currentShuffleIndex >= flaggenList.length) {
    startNewRound();
  }
  
  currentIndex = currentShuffle[currentShuffleIndex];
  currentShuffleIndex++;
  
  const canton = flaggenList[currentIndex];
  const abbr = canton.abbr;
  
  // Aktualisiere den Hintergrund des Containers anhand der Kantonsfarben
  const container = document.querySelector('.container');
  container.style.background = `linear-gradient(to bottom, ${canton.colors[0]}, ${canton.colors[1]})`;
  
  // Starte die Zoom-Animation für das flaggenbild
  flaggenImage.classList.remove("zoom");
  flaggenImage.onload = () => {
    void flaggenImage.offsetWidth; // Erzwingt einen Reflow, damit die Animation neu startet
    flaggenImage.classList.add("zoom");
  };
  
  // Setze das Bild (Bilder liegen im Ordner "img" relativ zur index.html)
  flaggenImage.src = `img/${abbr}.svg`;
}

/** Prüft die Antwort */
function checkAnswer(clickedButton, nameFromButton) {
  const correctName = flaggenList[currentIndex].name;
  const correctButton = flaggenList[currentIndex].buttonElement;
  
  if (nameFromButton === correctName) {
    // Richtig: Score erhöhen und visuelles Feedback geben
    score++;
    clickedButton.classList.add("correct");
    scoreDisplay.textContent = score;
    
    // Überprüfe, ob die Zielpunktzahl erreicht wurde
    if (score >= targetScore) {
      finishGame();
      return;
    }
    
    // Zeige das nächste flaggen nach kurzer Zeit
    setTimeout(() => {
      clickedButton.classList.remove("correct");
      showNextflaggen();
    }, 700);
  } else {
    // Falsch: Visuelles Feedback und Score zurücksetzen
    clickedButton.classList.add("wrong");
    correctButton.classList.add("correct");
    
    const finalScore = score;
    const finalTime = timerElement.textContent;
    
    setTimeout(() => {
      
      clickedButton.classList.remove("wrong");
      correctButton.classList.remove("correct");
      
      // Reset score to 0
      score = 0;
      scoreDisplay.textContent = score;
      
      clearInterval(timerInterval);
      startTimer();
      startNewRound();
      showNextflaggen();
    }, 700);
  }
}

/** Beendet das Spiel: Endgame-Overlay anzeigen */
function finishGame() {
  clearInterval(timerInterval);
  const finalScore = score;
  const finalTime = timerElement.textContent;
  
  // Überprüfe, ob die Zielpunktzahl erreicht wurde
  const resultText = (finalScore >= targetScore) ? "Geschafft 🎉" : "Verloren 😔";
  
  // Konfigurationsobjekt für das Endgame-Overlay:
  const endgameConfig = {
    result: resultText,
    results: [
      { category: "Punkte", value: finalScore.toString() },
      { category: "Zeit", value: finalTime }
    ],
    onSend: function(results) {
      const message = {
        quizId: "EU_FLAGGEN",
        Punkte: finalScore,
        Zeit: finalTime,
      };
      console.log("Custom onSend: Posting message:", message);
      window.parent.postMessage(message, "*");
    }
  };
  
  // Endgame-Overlay öffnen
  openEndgameOverlay(endgameConfig).then(function(response) {
    if (response.action === "play-again") {
      resetGame();
    }
  });
}


/** Setzt das Spiel zurück und zeigt das Startgame-Overlay erneut.
 * Hier wird zuerst das Spiel komplett neu initialisiert (einschließlich der Tags),
 * und anschließend das Startgame-Overlay eingeblendet.
 */
function resetGame() {
  clearInterval(timerInterval);
  // Neu initialisieren: Spielaufbau (Score, Timer, Buttons etc.) neu durchführen
  initGame();
  
  // Öffne das Startgame-Overlay erneut
  const overlayConfig = {
    title: "Flaggen",
    slider: { min: 1, max: 100, default: 30, step: 1 }
  };
  
  openOverlay(overlayConfig).then(function(settings) {
    // Hier wird der vom Slider übergebene Zielwert übernommen
    targetScore = parseInt(settings.sliderValue, 10);
    // Aktualisiere auch hier das DOM-Element:
    const tsElem = document.getElementById("targetScoreDisplay");
    if(tsElem) {
      tsElem.textContent = "Zielpunktzahl: " + targetScore;
    }
    // Nach Schließen des Overlays: Starte den Timer und aktiviere das Spiel
    resumeGame();
  });
}


/** Starte den Overlay-Prozess zum Öffnen des Startgame-Overlays.
 * Zuerst wird das Spiel initialisiert – so ist es im Hintergrund vollständig geladen und sichtbar.
 * Anschließend wird das Overlay angezeigt, und nach dessen Schließen der Spielablauf gestartet.
 */
function startOverlayHandler() {
  // Spiel initialisieren (Sichtbarkeit im Hintergrund)
  initGame();
  
  const overlayConfig = {
    title: "Flaggen",
    slider: { min: 1, max: 100, default: 30, step: 1 }
  };
  
  openOverlay(overlayConfig).then(function(settings) {
    // Hier wird der vom Slider übergebene Zielwert übernommen
    targetScore = parseInt(settings.sliderValue, 10);
    // Aktualisiere das neue Element:
    const tsElem = document.getElementById("targetScoreDisplay");
    if(tsElem) {
      tsElem.textContent = "Zielpunktzahl: " + targetScore;
    }
    // Sobald der Benutzer das Overlay schließt, startet der Timer und das Spiel wird interaktiv
    resumeGame();
  });
}


if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startOverlayHandler);
} else {
  startOverlayHandler();
}
