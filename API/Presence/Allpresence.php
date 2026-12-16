
<?php
require_once '../connection.php';

header('Content-Type: application/json');

try {
    $query = $con->prepare("SELECT id_agent, date_jour, heure_arrivee, heure_fin, statut
        FROM presence_journaliere
        ORDER BY heure_arrivee ASC");
    if (!$query->execute()) {
        throw new Exception($query->error);
    }

    $resultat = $query->get_result();
    $rows = [];

    while ($row = $resultat->fetch_assoc()) {
        $rows[] = $row;
    }

    // ✅ Même format que Node.js
    echo json_encode([
        "data" => $rows
    ]);

} catch (Exception $e) {

    http_response_code(500);
    echo json_encode([
        "state" => "error",
        "message" => $e->getMessage()
    ]);
}

$query->close();
$con->close();
