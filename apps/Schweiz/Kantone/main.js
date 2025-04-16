// main.js für Kantone
// Using an Immediately Invoked Function Expression (IIFE) to avoid variable redeclaration issues
(function() {
  // Prevent multiple initialization
  if (window.kantoneGameInitialized) {
    console.log("Kantone Game already initialized - skipping");
    return;
  }
  
  // Mark as initialized
  window.kantoneGameInitialized = true;
  console.log("Initializing Kantone Game");

  // Flags zum Aktivieren/Deaktivieren der Overlay-Nutzung:
  const useStartOverlay = false;  // kein Startoverlay – direkt starten
  const useEndOverlay   = true;   // Endgame‑Overlay soll genutzt werden

  // Array aller 26 Kantone
  const cantonList = [
    { abbr: "ZH", name: "Zürich" },
    { abbr: "BE", name: "Bern" },
    { abbr: "LU", name: "Luzern" },
    { abbr: "UR", name: "Uri" },
    { abbr: "SZ", name: "Schwyz" },
    { abbr: "OW", name: "Obwalden" },
    { abbr: "NW", name: "Nidwalden" },
    { abbr: "GL", name: "Glarus" },
    { abbr: "ZG", name: "Zug" },
    { abbr: "FR", name: "Freiburg" },
    { abbr: "SO", name: "Solothurn" },
    { abbr: "BS", name: "Basel-Stadt" },
    { abbr: "BL", name: "Basel-Landschaft" },
    { abbr: "SH", name: "Schaffhausen" },
    { abbr: "AR", name: "Appenzell Ausserrhoden" },
    { abbr: "AI", name: "Appenzell Innerrhoden" },
    { abbr: "SG", name: "St.Gallen" },
    { abbr: "GR", name: "Graubünden" },
    { abbr: "AG", name: "Aargau" },
    { abbr: "TG", name: "Thurgau" },
    { abbr: "TI", name: "Tessin" },
    { abbr: "VD", name: "Waadt" },
    { abbr: "VS", name: "Wallis" },
    { abbr: "NE", name: "Neuenburg" },
    { abbr: "GE", name: "Genf" },
    { abbr: "JU", name: "Jura" }
  ];

  // Farbkonstanten
  const DEFAULT_COLOR = "#7243FF";
  const CORRECT_COLOR = "#29FFA2";
  const WRONG_COLOR   = "#FFA227";

  // Spielzustandsvariablen
  let remainingCantons = [];
  let currentTarget = null;
  let correctCount = 0;
  let wrongCount = 0;
  let seconds = 0;
  let timerInterval = null;

  // DOM-Elemente
  const targetCantonElem = document.getElementById("target-canton");
  const timerElem        = document.getElementById("timer");
  const endGameBtn       = document.getElementById("end-game-btn");
  const mapContainer     = document.querySelector(".map-container");

  /* 
    --- Neuer Teil: SVG extern laden ---
    Wir laden hier die SVG-Datei (z. B. "img/map.svg") per fetch 
    und fügen sie in den .map-container ein, bevor das Spiel startet.
  */
  function loadSVG() {
    fetch("img/SchweizKarte.svg")
      .then(response => {
        if (!response.ok) {
          throw new Error("Fehler beim Laden der SVG-Datei.");
        }
        return response.text();
      })
      .then(svgText => {
        mapContainer.innerHTML = svgText;
        // Nachdem die SVG geladen wurde, starten wir das Spiel:
        startOverlayHandler();
      })
      .catch(error => {
        console.error("Fehler beim Laden der SVG:", error);
      });
  }

  /* ---------- INITIALISIERUNG DES SPIELS ---------- */
  function initGame() {
    remainingCantons = [...cantonList];
    correctCount = 0;
    wrongCount = 0;
    seconds = 0;
    updateTimerDisplay();

    const existingOverlay = document.getElementById("end-screen");
    if (existingOverlay) {
      existingOverlay.remove();
    }

    remainingCantons.forEach(canton => {
      const elem = document.getElementById("CH" + canton.abbr);
      if (elem) {
        elem.classList.remove("answered");
        elem.setAttribute("fill", DEFAULT_COLOR);
      }
      const tagElem = document.getElementById("Tag_" + canton.abbr);
      if (tagElem) {
        tagElem.style.visibility = "hidden";
      }
    });

    cantonList.forEach(canton => {
      const elem = document.getElementById("CH" + canton.abbr);
      if (elem) {
        elem.onclick = () => handleCantonClick(canton.abbr);
      }
    });

    chooseNextCanton();
  }

  /* ---------- Timer-Funktionen ---------- */
  function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      seconds++;
      updateTimerDisplay();
    }, 1000);
  }

  function updateTimerDisplay() {
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    timerElem.textContent = `${minutes}:${secs}`;
  }

  /* ---------- Auswahl des nächsten Kantons ---------- */
  function chooseNextCanton() {
    if (remainingCantons.length === 0) {
      finishGame();
      return;
    }
    const randIndex = Math.floor(Math.random() * remainingCantons.length);
    currentTarget = remainingCantons[randIndex];
    targetCantonElem.textContent = currentTarget.name;
  }

  /* ---------- Klick-Handler ---------- */
  function handleCantonClick(clickedAbbr) {
    const clickedElem = document.getElementById("CH" + clickedAbbr);
    if (clickedElem.classList.contains("answered")) return;

    disableAllClicks();

    if (clickedAbbr === currentTarget.abbr) {
      clickedElem.setAttribute("fill", CORRECT_COLOR);
      clickedElem.classList.add("answered");
      showTag(currentTarget.abbr);
      correctCount++;
      removeCurrentTarget();
      setTimeout(() => {
        enableAllClicks();
        chooseNextCanton();
      }, 700);
    } else {
      const correctElem = document.getElementById("CH" + currentTarget.abbr);
      if (correctElem) {
        correctElem.setAttribute("fill", WRONG_COLOR);
        correctElem.classList.add("answered");
        showTag(currentTarget.abbr);
      }
      wrongCount++;
      removeCurrentTarget();
      setTimeout(() => {
        enableAllClicks();
        chooseNextCanton();
      }, 700);
    }
  }

  function removeCurrentTarget() {
    remainingCantons = remainingCantons.filter(canton => canton.abbr !== currentTarget.abbr);
  }

  function showTag(abbr) {
    const tagElem = document.getElementById("Tag_" + abbr);
    if (tagElem) {
      tagElem.style.visibility = "visible";
    }
  }

  function disableAllClicks() {
    cantonList.forEach(canton => {
      const elem = document.getElementById("CH" + canton.abbr);
      if (elem) {
        elem.style.pointerEvents = "none";
      }
    });
  }

  function enableAllClicks() {
    cantonList.forEach(canton => {
      const elem = document.getElementById("CH" + canton.abbr);
      if (elem && !elem.classList.contains("answered")) {
        elem.style.pointerEvents = "auto";
      }
    });
  }

  /* ---------- Overlay-Integration ---------- */
  function resumeGame() {
    startTimer();
    enableAllClicks();
  }

  function waitForOpenEndgameOverlay(callback) {
    // Wir suchen die Funktion im globalen Scope
    if (typeof window.openEndgameOverlay === "function") {
      console.log("openEndgameOverlay ist verfügbar.");
      callback();
    } else {
      console.log("Warte auf openEndgameOverlay...");
      setTimeout(() => waitForOpenEndgameOverlay(callback), 100);
    }
  }

  function finishGame() {
    clearInterval(timerInterval);
    const finalCorrect = correctCount;
    const finalWrong   = wrongCount;
    const finalTime    = timerElem.textContent;

    const resultText = (finalCorrect >= finalWrong) ? "Geschafft 🎉" : "Verloren 😔";

    const endgameConfig = {
      result: resultText,
      results: [
        { category: "Richtig", value: finalCorrect.toString() },
        { category: "Falsch", value: finalWrong.toString() },
        { category: "Zeit", value: finalTime }
      ],
      onSend: function(results) {
        const message = {
          quizId: "SCHWEIZ_KANTONE",
          Richtig: finalCorrect,
          Falsch: finalWrong,
          Zeit: finalTime,
        };
        console.log("Custom onSend (KANTONE_GAME): Posting message:", message);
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
      alert("Spiel beendet.\nRichtig: " + finalCorrect +
            "\nFalsch: " + finalWrong +
            "\nZeit: " + finalTime);
      resetGame();
    }
  }

  function resetGame() {
    clearInterval(timerInterval);
    initGame();
    const overlayConfig = {
      title: "Kantone Quiz",
      description: "Finde den gesuchten Kanton. Viel Erfolg!"
    };
    if (useStartOverlay) {
      window.openOverlay(overlayConfig).then(function(settings) {
        resumeGame();
      });
    } else {
      const startOverlay = document.querySelector('.overlay.startgame');
      if (startOverlay) {
        startOverlay.style.display = 'none';
      }
      resumeGame();
    }
  }

  function startOverlayHandler() {
    initGame();
    const overlayConfig = {
      title: "Kantone Quiz",
      description: "Finde den gesuchten Kanton. Viel Erfolg!"
    };
    if (useStartOverlay) {
      window.openOverlay(overlayConfig).then(function(settings) {
        resumeGame();
      });
    } else {
      const startOverlay = document.querySelector('.overlay.startgame');
      if (startOverlay) {
        startOverlay.style.display = 'none';
      }
      resumeGame();
    }
  }

  /* ---------- Event Listener ---------- */
  if (endGameBtn) {
    endGameBtn.addEventListener("click", finishGame);
  }

  // Statt startOverlayHandler() direkt aufzurufen, laden wir zunächst die externe SVG:
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadSVG);
  } else {
    loadSVG();
  }

  // Export functions to the global scope if needed
  window.kantoneGame = {
    finishGame: finishGame,
    resetGame: resetGame
  };
})(); // End of IIFE