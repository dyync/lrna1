// Neue Konfiguration, die Kategorien und Apps enthält
window.CONFIG = {
  // Kategorien definieren
  categories: [
    { 
      id: "schweiz", 
      title: "Die Schweiz",
      description: "Lerne alles über die Schweiz, ihre Kantone, Symbole und Politik."
    },
    { 
      id: "eu", 
      title: "Europa & EU",
      description: "Entdecke europäische Länder, ihre Flaggen und Besonderheiten."
    },
    { 
      id: "wirtschaft", 
      title: "Wirtschaft",
      description: "Verstehe wirtschaftliche Grundprinzipien und Zusammenhänge."
    },
    { 
      id: "geld", 
      title: "Geld und Konsum",
      description: "Lerne den Umgang mit Geld und bewusstes Konsumverhalten."
    },
    { 
      id: "geschichte", 
      title: "Geschichte",
      description: "Erfahre mehr über wichtige historische Ereignisse und Entwicklungen."
    },
    { 
      id: "persoenlichkeit", 
      title: "Persönlichkeit",
      description: "Erkunde verschiedene Aspekte der Persönlichkeitsentwicklung."
    }
  ],
  
  // Apps/Spiele definieren mit Kategorie-Zuordnung
  apps: [
    {
      title: "Wappen",
      folder: "Schweiz/Wappen",
      category: "schweiz"
    },
    {
      title: "Kantone",
      folder: "Schweiz/Kantone",
      category: "schweiz"
    },
    {
      title: "Bundesrat",
      folder: "Schweiz/Bundesrat",
      category: "schweiz"
    },
    {
      title: "Flaggen",
      folder: "EU/Flaggen",
      category: "eu"
    },
    {
      title: "Länder",
      folder: "EU/Laender",
      category: "eu"
    },

    {
      title: "Wirtschaftskreislauf",
      folder: "wirtschaft/wirtschaftskreislauf",
      category: "wirtschaft"
    }
    
  ]
};

// Zur Kompatibilität mit bestehendem Code
window.APPS = window.CONFIG.apps;