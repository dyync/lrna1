<?php
session_start();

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
    $password = trim($_POST['password']);
    
    $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $userData = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($userData && password_verify($password, $userData['password'])) {
        $_SESSION['user_id'] = $userData['id'];
        echo "Login erfolgreich!";
        // Optional: Weiterleitung zu einer geschützten Seite:
        // header("Location: geschuetzt.php");
        // exit;
    } else {
        echo "Ungültige Anmeldedaten!";
    }
}
?>

<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <title>Login</title>
</head>
<body>
    <h1>Login</h1>
    <form method="post" action="">
        <label for="username">Benutzername:</label><br>
        <input type="text" id="username" name="username" required><br><br>
        
        <label for="password">Passwort:</label><br>
        <input type="password" id="password" name="password" required><br><br>
        
        <button type="submit">Login</button>
    </form>
</body>
</html>
