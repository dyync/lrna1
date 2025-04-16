// new main.js für Kantone

// Flags zum Aktivieren/Deaktivieren der Overlay-Nutzung:
const useStartOverlay = false;  // kein Startoverlay – direkt starten
const useEndOverlay   = true;   // Endgame‑Overlay soll genutzt werden

// Array aller 26 Kantone
const countryList = [
  { abbr: "AL", name: "Albanien" },
  { abbr: "AD", name: "Andorra" },
  { abbr: "AM", name: "Armenien" },
  { abbr: "AT", name: "Österreich" },
  { abbr: "BE", name: "Belgien" },
  { abbr: "BG", name: "Bulgarien" },
  { abbr: "BA", name: "Bosnien und Herzegowina" },
  { abbr: "BY", name: "Belarus" },
  { abbr: "CH", name: "Schweiz" },
  { abbr: "CZ", name: "Tschechien" },
  { abbr: "DE", name: "Deutschland" },
  { abbr: "DK", name: "Dänemark" },
  { abbr: "EE", name: "Estland" },
  { abbr: "FI", name: "Finnland" },
  { abbr: "GB", name: "Vereinigtes Königreich" },
  { abbr: "GE", name: "Georgien" },
  { abbr: "GR", name: "Griechenland" },
  { abbr: "HR", name: "Kroatien" },
  { abbr: "HU", name: "Ungarn" },
  { abbr: "IE", name: "Irland" },
  { abbr: "IS", name: "Island" },
  { abbr: "IT", name: "Italien" },
  { abbr: "LI", name: "Liechtenstein" },
  { abbr: "LT", name: "Litauen" },
  { abbr: "LU", name: "Luxemburg" },
  { abbr: "LV", name: "Lettland" },
  { abbr: "MD", name: "Moldawien" },
  { abbr: "MK", name: "Nordmazedonien" },
  { abbr: "ME", name: "Montenegro" },
  { abbr: "NO", name: "Norwegen" },
  { abbr: "PL", name: "Polen" },
  { abbr: "PT", name: "Portugal" },
  { abbr: "RO", name: "Rumänien" },
  { abbr: "RS", name: "Serbien" },
  { abbr: "SK", name: "Slowakei" },
  { abbr: "SI", name: "Slowenien" },
  { abbr: "SE", name: "Schweden" },
  { abbr: "TR", name: "Türkei" },
  { abbr: "UA", name: "Ukraine" },
  { abbr: "XK", name: "Kosovo" },
  { abbr: "NL", name: "Niederlande" },
  { abbr: "ES", name: "Spanien" },
  { abbr: "FR", name: "Frankreich" },
  { abbr: "CY", name: "Zypern" }
];


// Farbkonstanten
const DEFAULT_COLOR = "#7243FF";
const CORRECT_COLOR = "#29FFA2";
const WRONG_COLOR   = "#FFA227";

// Spielzustandsvariablen
let remainingcountrys = [];
let currentTarget = null;
let correctCount = 0;
let wrongCount = 0;
let seconds = 0;
let timerInterval = null;

// DOM-Elemente
const targetcountryElem = document.getElementById("target-country");
const timerElem        = document.getElementById("timer");
const endGameBtn       = document.getElementById("end-game-btn");
const mapContainer     = document.querySelector(".map-container");

/* 
  --- Neuer Teil: SVG extern laden ---
  Wir laden hier die SVG-Datei (z. B. "img/map.svg") per fetch 
  und fügen sie in den .map-container ein, bevor das Spiel startet.
*/
function loadSVG() {
  fetch("img/EuropaKarte.svg")
    .then(response => {
      if (!response.ok) {
        throw new Error("Fehler beim Laden der SVG-Datei.");
      }
      return response.text();
    })
    .then(svgText => {
      mapContainer.innerHTML = svgText;
      // Add hover styles to all country elements
      countryList.forEach(country => {
        const elem = document.getElementById(country.abbr);
        if (elem) {
          elem.style.cursor = 'pointer';
          elem.addEventListener('mouseenter', () => {
            if (!elem.classList.contains('answered')) {
              elem.setAttribute('fill', '#9E75FF'); // lighter hover color
            }
          });
          elem.addEventListener('mouseleave', () => {
            if (!elem.classList.contains('answered')) {
              elem.setAttribute('fill', DEFAULT_COLOR);
            }
          });
        }
      });
      // Start the game after adding hover effects
      startOverlayHandler();
    })
    .catch(error => {
      console.error("Fehler beim Laden der SVG:", error);
    });
}

/* ---------- INITIALISIERUNG DES SPIELS ---------- */
function initGame() {
  remainingcountrys = [...countryList];
  correctCount = 0;
  wrongCount = 0;
  seconds = 0;
  updateTimerDisplay();

  const existingOverlay = document.getElementById("end-screen");
  if (existingOverlay) {
    existingOverlay.remove();
  }

  remainingcountrys.forEach(country => {
    const elem = document.getElementById(country.abbr);
    if (elem) {
      elem.classList.remove("answered");
      elem.setAttribute("fill", DEFAULT_COLOR);
    }
    // Commenting out tag-related code
    /*const tagElem = document.getElementById("Tag_" + country.abbr);
    if (tagElem) {
      tagElem.style.visibility = "hidden";
    }*/
  });

  countryList.forEach(country => {
    const elem = document.getElementById(country.abbr);
    if (elem) {
      elem.onclick = () => handlecountryClick(country.abbr);
    }
  });

  chooseNextcountry();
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
function chooseNextcountry() {
  if (remainingcountrys.length === 0) {
    finishGame();
    return;
  }
  const randIndex = Math.floor(Math.random() * remainingcountrys.length);
  currentTarget = remainingcountrys[randIndex];
  targetcountryElem.textContent = currentTarget.name;
}

/* ---------- Klick-Handler ---------- */
function handlecountryClick(clickedAbbr) {
  const clickedElem = document.getElementById(clickedAbbr);
  if (clickedElem.classList.contains("answered")) return;

  disableAllClicks();

  if (clickedAbbr === currentTarget.abbr) {
    clickedElem.setAttribute("fill", CORRECT_COLOR);
    clickedElem.classList.add("answered");
    // Commenting out tag show
    //showTag(currentTarget.abbr);
    correctCount++;
    removeCurrentTarget();
    setTimeout(() => {
      enableAllClicks();
      chooseNextcountry();
    }, 700);
  } else {
    const correctElem = document.getElementById(currentTarget.abbr);
    if (correctElem) {
      correctElem.setAttribute("fill", WRONG_COLOR);
      correctElem.classList.add("answered");
      // Commenting out tag show
      //showTag(currentTarget.abbr);
    }
    wrongCount++;
    removeCurrentTarget();
    setTimeout(() => {
      enableAllClicks();
      chooseNextcountry();
    }, 700);
  }
}

function removeCurrentTarget() {
  remainingcountrys = remainingcountrys.filter(country => country.abbr !== currentTarget.abbr);
}

// Commenting out entire showTag function as it's not needed
/*function showTag(abbr) {
  const tagElem = document.getElementById("Tag_" + abbr);
  if (tagElem) {
    tagElem.style.visibility = "visible";
  }
}*/

function disableAllClicks() {
  countryList.forEach(country => {
    const elem = document.getElementById(country.abbr);
    if (elem) {
      elem.style.pointerEvents = "none";
    }
  });
}

function enableAllClicks() {
  countryList.forEach(country => {
    const elem = document.getElementById(country.abbr);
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
  if (typeof openEndgameOverlay === "function") {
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
        quizId: "EU_LAENDER",
        Richtig: finalCorrect,
        Falsch: finalWrong,
        Zeit: finalTime,
      };
      console.log("Custom onSend (EU_LAENDER): Posting message:", message);
      window.parent.postMessage(message, "*");
    }
  };

  if (useEndOverlay) {
    waitForOpenEndgameOverlay(() => {
      openEndgameOverlay(endgameConfig).then(function(response) {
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
    title: "EU Länder",
    description: "Finde das gesuchte Land. Viel Erfolg!"
  };
  if (useStartOverlay) {
    openOverlay(overlayConfig).then(function(settings) {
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
    title: "EU Länder",
    description: "Finde das gesuchte Land. Viel Erfolg!"
  };
  if (useStartOverlay) {
    openOverlay(overlayConfig).then(function(settings) {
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
