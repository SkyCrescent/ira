
<?php

header('Content-Type: application/json');

require_once "../connection.php";

try {

    if (
        !isset($_POST['date'])
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Champs manquants"
        ]);

        exit;
    }

    $date = $_POST['date'];


    //$fournisseur = intval($_POST['fournisseur']);
    //$fournisseur = 2;

    // 🔹 Requête pour récupérer le produit
    $query = $con->prepare("SELECT id_agent, date_jour, heure_arrivee, heure_fin, statut
        FROM presence_journaliere
        WHERE date_jour = ?
        ORDER BY heure_arrivee ASC");
    $query->bind_param("s", $date);

    if (!$query->execute()) {
        throw new Exception($query->error);
    }

    $result = $query->get_result();
    $rows = [];

    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }

    // ✅ Format identique à Node.js
    echo json_encode([
        "data" => $rows
    ]);


} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);

}

?>
