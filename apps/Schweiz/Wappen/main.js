// Array aller verfügbarer Kantone.
const wappenList = [
  { abbr: "AG", name: "Aargau", colors: ["var(--color-blue-top)", "var(--color-blue-bottom)"] },
  { abbr: "AR", name: "Appenzell Ausserrhoden", colors: ["var(--color-grey-top)", "var(--color-grey-bottom)"] },
  { abbr: "AI", name: "Appenzell Innerrhoden", colors: ["var(--color-grey-top)", "var(--color-grey-bottom)"] },
  { abbr: "BL", name: "Basel-Landschaft", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "BS", name: "Basel-Stadt", colors: ["var(--color-grey-top)", "var(--color-grey-bottom)"] },
  { abbr: "BE", name: "Bern", colors: ["var(--color-yellow-top)", "var(--color-yellow-bottom)"] },
  { abbr: "FR", name: "Freiburg", colors: ["var(--color-grey-top)", "var(--color-grey-bottom)"] },
  { abbr: "GE", name: "Genf", colors: ["var(--color-yellow-top)", "var(--color-yellow-bottom)"] },
  { abbr: "GL", name: "Glarus", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "GR", name: "Graubünden", colors: ["var(--color-blue-top)", "var(--color-blue-bottom)"] },
  { abbr: "JU", name: "Jura", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "LU", name: "Luzern", colors: ["var(--color-blue-top)", "var(--color-blue-bottom)"] },
  { abbr: "NE", name: "Neuenburg", colors: ["var(--color-green-top)", "var(--color-green-bottom)"] },
  { abbr: "NW", name: "Nidwalden", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "OW", name: "Obwalden", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "SH", name: "Schaffhausen", colors: ["var(--color-yellow-top)", "var(--color-yellow-bottom)"] },
  { abbr: "SZ", name: "Schwyz", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "SO", name: "Solothurn", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "SG", name: "St.Gallen", colors: ["var(--color-green-top)", "var(--color-green-bottom)"] },
  { abbr: "TI", name: "Tessin", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "TG", name: "Thurgau", colors: ["var(--color-green-top)", "var(--color-green-bottom)"] },
  { abbr: "UR", name: "Uri", colors: ["var(--color-yellow-top)", "var(--color-yellow-bottom)"] },
  { abbr: "VD", name: "Waadt", colors: ["var(--color-green-top)", "var(--color-green-bottom)"] },
  { abbr: "VS", name: "Wallis", colors: ["var(--color-red-top)", "var(--color-red-bottom)"] },
  { abbr: "ZG", name: "Zug", colors: ["var(--color-blue-top)", "var(--color-blue-bottom)"] },
  { abbr: "ZH", name: "Zürich", colors: ["var(--color-blue-top)", "var(--color-blue-bottom)"] }  
];

// Timer-Variablen
let seconds = 0;
let timerInterval = null;

// Quiz-Variablen
let score = 0;                   // Aktuelle Punktzahl
let currentShuffle = [];         // Zufällige Reihenfolge aller Indizes
let currentShuffleIndex = 0;     // Aktuelle Position in der Shuffle
let currentIndex = -1;           // Index des angezeigten Wappens
let targetScore = 0;             // Zielpunktzahl, vom Startgame-Overlay eingegeben

// DOM-Elemente
const wappenImage   = document.getElementById("wappenImage");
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

  // Buttons erstellen, Runde vorbereiten und erstes Wappen anzeigen
  createTagButtons();
  startNewRound();
  showNextWappen();
}

/** Startet das Spiel (z. B. den Timer), nachdem der Benutzer im Overlay auf "Spiel Starten" klickt. */
function resumeGame() {
  startTimer();
  // Hier können zusätzlich interaktive Elemente freigegeben werden,
  // z. B. indem eine CSS-Klasse entfernt wird, die pointer-events deaktiviert.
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

/** Erzeugt Buttons für alle Kantone */
function createTagButtons() {
  tagsContainer.innerHTML = ""; // Vorherige Buttons entfernen
  wappenList.forEach(item => {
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
  const indices = wappenList.map((_, i) => i);
  // Fisher-Yates-Shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const rand = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[rand]] = [indices[rand], indices[i]];
  }
  
  currentShuffle = indices;
  currentShuffleIndex = 0;
}

/** Zeigt das nächste Wappen an */
function showNextWappen() {
  if (currentShuffleIndex >= wappenList.length) {
    startNewRound();
  }
  
  currentIndex = currentShuffle[currentShuffleIndex];
  currentShuffleIndex++;
  
  const canton = wappenList[currentIndex];
  const abbr = canton.abbr;
  
  // Aktualisiere den Hintergrund des Containers anhand der Kantonsfarben
  const container = document.querySelector('.container');
  container.style.background = `linear-gradient(to bottom, ${canton.colors[0]}, ${canton.colors[1]})`;
  
  // Starte die Zoom-Animation für das Wappenbild
  wappenImage.classList.remove("zoom");
  wappenImage.onload = () => {
    void wappenImage.offsetWidth; // Erzwingt einen Reflow, damit die Animation neu startet
    wappenImage.classList.add("zoom");
  };
  
  // Setze das Bild (Bilder liegen im Ordner "img" relativ zur index.html)
  wappenImage.src = `img/${abbr}.svg`;
}

/** Prüft die Antwort */
function checkAnswer(clickedButton, nameFromButton) {
  const correctName = wappenList[currentIndex].name;
  const correctButton = wappenList[currentIndex].buttonElement;
  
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
    
    // Zeige das nächste Wappen nach kurzer Zeit
    setTimeout(() => {
      clickedButton.classList.remove("correct");
      showNextWappen();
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
      showNextWappen();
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
        quizId: "SCHWEIZ_WAPPEN",
        Punkte: finalScore,
        Zeit: finalTime,
      };
      console.log("Sending message:", message);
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
    title: "Wappen",
    slider: { min: 1, max: 100, default: 26, step: 1 }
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
    title: "Wappen",
    slider: { min: 1, max: 100, default: 26, step: 1 }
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