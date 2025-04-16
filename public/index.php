<?php
// Hier kannst du PHP-Code einfügen, z.B. für Datenbank-Abfragen
// oder zum Einbinden anderer PHP-Dateien
$pageTitle = "Meine Lernapps";

// Beispiel für eine Variable, die im HTML verwendet wird
$currentDate = date("d.m.Y");
?>
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <title><?php echo $pageTitle; ?></title>
  <link rel="stylesheet" href="/src/css/output.css">
</head>
<body class="font-base default-site-settings flex flex-col min-h-screen">
  <!-- Header mit Logo -->
  <?php include '../src/views/partials/header.php'; ?>

  <!-- Div über komplette Breite für Kategorien und Buttons -->
  <div class="flex w-full bg-brand-grey2 mt-20 p-20">
    <!-- Linke Spalte: Kategorien -->
    <div class="w-[250px] p-20 bg-brand-grey1 mr-20">
      <!-- Kategorie-Liste wird per JavaScript gefüllt -->
      <div id="categories-list"></div>
    </div>

    <!-- Rechte Spalte: Hauptinhalt mit Spielebuttons -->
    <div class="flex-1 p-20 bg-brand-grey1">
      <h1 id="category-title" class="text-heading mb-20 p-10 bg-brand-grey2"></h1>
      <div id="games-container" class="p-20 bg-brand-grey1 min-h-[200px] flex flex-wrap gap-15 items-start">
        <!-- Hier werden die Spiele-Buttons dynamisch eingefügt -->
      </div>
    </div>
  </div>
  
  <div id="app-container" class="w-full flex-grow mt-20 bg-brand-grey1 hidden">
    <iframe id="appIframe" src="about:blank" class="w-full h-screen border-none bg-brand-white" scrolling="no"></iframe>
</div>


  <!-- Einfaches JavaScript für die Kategorie-Auswahl -->
  <script>
    // Alle Kategorie-Elemente auswählen
    const categoryItems = document.querySelectorAll('.category-item');
    
    // Event-Listener für jedes Kategorie-Element hinzufügen
    categoryItems.forEach(item => {
      item.addEventListener('click', function() {
        // Aktive Klasse von allen Elementen entfernen
        categoryItems.forEach(cat => cat.classList.remove('active'));
        
        // Aktive Klasse zum geklickten Element hinzufügen
        this.classList.add('active');
        
        // Titel im rechten Bereich aktualisieren
        document.getElementById('category-title').textContent = this.textContent;
      });
    });
  </script>
  
  <!-- Originale Scripte laden -->
  <script src="/config/appsConfig.js"></script>
  <script src="/public/main.js"></script>
  
</body>
</html>