
<?php

header('Content-Type: application/json');

require_once "../connection.php";

try {

    // Vérification des champs obligatoires
    if (
        !isset($_POST['id']) ||
        !isset($_POST['id_agent']) ||
        !isset($_POST['motif']) ||
        !isset($_POST['date_debut']) ||
        !isset($_POST['date_fin']) ||
        !isset($_POST['description']) ||
        !isset($_POST['statut'])
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Champs manquants"
        ]);

        exit;
    }

    // Récupération des données
    $id = $_POST['id'];
    $id_agent = $_POST['id_agent'];
    $motif = $_POST['motif'];
    $date_debut = $_POST['date_debut'];
    $date_fin = $_POST['date_fin'];
    $description = $_POST['description'];
    $statut = $_POST['statut'];

    // Requête de modification
    $query = $con->prepare(
        "UPDATE historique_absence
         SET id_agent = ?,
             motif = ?,
             date_debut = ?,
             date_fin = ?,
             description = ?,
             statut = ?
         WHERE id = ?"
    );

    $query->bind_param(
        "ssssssi",
        $id_agent,
        $motif,
        $date_debut,
        $date_fin,
        $description,
        $statut,
        $id
    );

    $query->execute();

    if ($query->affected_rows >= 0) {

        echo json_encode([
            "success" => true,
            "message" => "Permission modifiée avec succès"
        ]);

    } else {

        echo json_encode([
            "success" => false,
            "message" => "Aucune modification effectuée"
        ]);

    }

    $query->close();

} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);

}

?>
