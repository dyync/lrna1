<?php
// Datenbankverbindungsdaten
$host    = '6n0rsg.myd.infomaniak.com';
$port    = '3306';
$dbname  = '6n0rsg_login'; // Name deiner Datenbank
$db_user = '6n0rsg_user'; // Deinen DB-Benutzernamen hier eintragen
$db_pass = '1eberle.kim_ANK!';  // Dein DB-Passwort hier eintragen

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$dbname;charset=utf8", $db_user, $db_pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Verbindung fehlgeschlagen: " . $e->getMessage());
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username']);
    $email    = trim($_POST['email']);
    // Passwort verschlüsseln
    $password = password_hash(trim($_POST['password']), PASSWORD_DEFAULT);
    
    $stmt = $pdo->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
    if ($stmt->execute([$username, $email, $password])) {
        echo "Registrierung erfolgreich!";
    } else {
        echo "Fehler bei der Registrierung.";
    }
}
?>

<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <title>Registrierung</title>
</head>
<body>
    <h1>Registrierung</h1>
    <form method="post" action="">
        <label for="username">Benutzername:</label><br>
        <input type="text" id="username" name="username" required><br><br>
        
        <label for="email">E-Mail:</label><br>
        <input type="email" id="email" name="email" required><br><br>
        
        <label for="password">Passwort:</label><br>
        <input type="password" id="password" name="password" required><br><br>
        
        <button type="submit">Registrieren</button>
    </form>
</body>
</html>
