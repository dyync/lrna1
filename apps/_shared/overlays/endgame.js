/* overlays/endgame.js */
/* overlays/endgame.js */
(function() {
  /**
   * Öffnet das Endgame-Overlay mit der übergebenen Konfiguration.
   *
   * config.result: Überschrift (z. B. "Geschafft" oder "Verloren")
   * config.results: Array von Ergebniszeilen, z. B.:
   *   [ { category: "Punkte", value: "26" },
   *     { category: "Zeit", value: "03:46" } ]
   * config.onSend: Optionaler Callback, der beim Klick auf "Ergebnisse senden" aufgerufen wird.
   *                Erhält als Parameter config.results.
   *                Falls nicht definiert, wird eine Default-Funktion genutzt, die per postMessage sendet.
   *
   * Das Promise wird erst aufgelöst, wenn "Nochmal spielen" geklickt wird.
   *
   * @returns {Promise} Löst auf mit { action: "play-again" }.
   */
  window.openEndgameOverlay = function(config) {
    // Überschrift setzen
    const header = document.getElementById("result-header");
    if (config.result) {
      header.textContent = config.result;
    }
    
    // Ergebnisliste leeren und füllen
    const resultsList = document.getElementById("results-list");
    resultsList.innerHTML = "";
    if (Array.isArray(config.results)) {
      config.results.forEach(item => {
        // Erzeuge eine Zeile im gewünschten Format:
        // <div class="result-item">
        //   <span class="result-label">Kategorie</span>
        //   <span class="result-value">Wert</span>
        // </div>
        const row = document.createElement("div");
        row.className = "result-item";
        
        const label = document.createElement("span");
        label.className = "result-label";
        label.textContent = item.category; // optional: + ":" falls gewünscht
        
        const value = document.createElement("span");
        value.className = "result-value";
        value.textContent = item.value;
        
        row.appendChild(label);
        row.appendChild(value);
        resultsList.appendChild(row);
      });
    }
    
    // Endgame-Overlay sichtbar machen
    const overlayElem = document.querySelector(".overlay.endgame");
    overlayElem.style.display = "flex";
    
    // "Ergebnisse senden"-Button zurücksetzen und alte Event-Listener entfernen
    const sendBtn = document.getElementById("send-results-btn");
    
    // WICHTIG: Klone den Button, um alle vorherigen Event-Listener zu entfernen
    const newSendBtn = sendBtn.cloneNode(true);
    sendBtn.parentNode.replaceChild(newSendBtn, sendBtn);
    newSendBtn.textContent = "Ergebnisse senden";
    newSendBtn.disabled = false;
    
    // Default onSend-Funktion, falls keiner übergeben wird
    const defaultOnSend = function(results) {
      let score, time;
      console.log("Default onSend: Received results:", results);
      results.forEach(item => {
        if (item.category.toLowerCase() === "punkte") {
          score = item.value;
        }
        if (item.category.toLowerCase() === "zeit") {
          time = item.value;
        }
      });
      // Versuche, die iFrame-ID zu ermitteln (oder verwende einen Dummy-Wert)
      let iframeId = "dummyIframeId";
      try {
        iframeId = window.frameElement.id;
      } catch (e) {
        console.log("Could not retrieve iframe id:", e);
      }
      const message = {
        quizId: "WAPPEN_QUIZ",
        score: score,
        time: time,
        iframeId: iframeId
      };
      console.log("Default onSend: Posting message:", message);
      window.parent.postMessage(message, "*");
    };
    
    // Füge den Event-Listener an den neuen Button an
    newSendBtn.addEventListener("click", function() {
      console.log("Send button clicked. Config results:", config.results);
      if (typeof config.onSend === "function") {
        console.log("Custom onSend provided. Invoking custom onSend with results:", config.results);
        config.onSend(config.results);
      } else {
        console.log("No custom onSend provided. Using default onSend.");
        defaultOnSend(config.results);
      }
      newSendBtn.textContent = "✓";
      newSendBtn.disabled = true; // Prevent double-clicks
    });
    
    // Promise wird aufgelöst, wenn "Nochmal spielen" geklickt wird
    return new Promise(function(resolve) {
      const playAgainBtn = document.getElementById("play-again-btn");
      // WICHTIG: Auch hier den Button klonen
      const newPlayAgainBtn = playAgainBtn.cloneNode(true);
      playAgainBtn.parentNode.replaceChild(newPlayAgainBtn, playAgainBtn);
      
      newPlayAgainBtn.addEventListener("click", function() {
        overlayElem.style.display = "none";
        resolve({ action: "play-again" });
      });
    });
  };
})();
