// main.js - Erweiterte Version zum Anzeigen von Kategorien und Apps
document.addEventListener("DOMContentLoaded", function() {
  // DOM-Elemente greifen
  const categoriesList = document.getElementById("categories-list");
  const gamesContainer = document.getElementById("games-container");
  const categoryTitle = document.getElementById("category-title");
  const appContainer = document.getElementById("app-container");
  const appIframe = document.getElementById("appIframe");
  
  // Funktion zum Anzeigen der Spiele einer Kategorie
  function showAppsForCategory(categoryId) {
    // Container leeren
    gamesContainer.innerHTML = '';
    
    // Kategorie-Überschrift setzen
    const category = window.CONFIG.categories.find(cat => cat.id === categoryId);
    if (category) {
      categoryTitle.textContent = category.title;
    }
    
    // Spiele der Kategorie filtern und anzeigen
    const categoryApps = window.CONFIG.apps.filter(app => app.category === categoryId);
    
    if (categoryApps.length === 0) {
      gamesContainer.innerHTML = '<p>Keine Spiele in dieser Kategorie verfügbar.</p>';
      return;
    }
    
    // Für jede App einen Button erstellen
    categoryApps.forEach(app => {
      const btn = document.createElement("button");
      btn.classList.add("app-button");
      btn.textContent = app.title;
      
      // Klick-Event für App-Start
      btn.addEventListener("click", () => {
        // App-Container anzeigen
        appContainer.classList.remove("hidden");
        
        // iframe-Source: Ordner + /index.html
        appIframe.src = `../apps/${app.folder}/index.html`;
        
        // Zum App-Container scrollen
        
      });
      
      // Button in den Games-Container einfügen
      gamesContainer.appendChild(btn);
    });
  }
  
  // Alle Kategorien als Buttons erstellen
  window.CONFIG.categories.forEach((category, index) => {
    const categoryItem = document.createElement("div");
    categoryItem.classList.add("category-item");
    categoryItem.setAttribute("data-category", category.id);
    categoryItem.textContent = category.title;
    
    // Erste Kategorie als aktiv markieren
    if (index === 0) {
      categoryItem.classList.add("active");
      // Spiele der ersten Kategorie anzeigen
      showAppsForCategory(category.id);
    }
    
    // Klick-Event
    categoryItem.addEventListener("click", () => {
      // Aktive Klasse entfernen
      document.querySelectorAll(".category-item").forEach(item => {
        item.classList.remove("active");
      });
      
      // Aktive Klasse hinzufügen
      categoryItem.classList.add("active");
      
      // App-Container ausblenden
      appContainer.classList.add("hidden");
      
      // Spiele für diese Kategorie anzeigen
      showAppsForCategory(category.id);
    });
    
    // Zu Kategorien-Liste hinzufügen
    categoriesList.appendChild(categoryItem);
  });
  
  // Event-Listener für Klicks außerhalb des Spiels (optional)
  document.addEventListener("click", function(event) {
    // Wenn der Klick nicht innerhalb des iframe oder app-container ist
    if (!appContainer.contains(event.target) && 
        !event.target.classList.contains('app-button')) {
      // Prüfen ob das Spiel angezeigt wird
      if (!appContainer.classList.contains('hidden')) {
        // App-Container ausblenden
        appContainer.classList.add("hidden");
        
        // iframe-Source zurücksetzen (nach kurzer Verzögerung)
        setTimeout(() => {
          appIframe.src = "about:blank";
        }, 300);
      }
    }
  });
});