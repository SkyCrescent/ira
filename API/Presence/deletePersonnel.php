<?php
header('Content-Type: application/json');
require_once '../connection.php';

try {

    // 🔐 Vérifier que l'ID est fourni
    if (!isset($_POST['id'])) {
        http_response_code(400);
        echo json_encode([
            "message" => "ID manquant !"
        ]);
        exit;
    }

    $id = intval($_POST['id']);

    // 🔹 Supprimer le produit
    $query = $con->prepare("DELETE FROM personnel WHERE id = ? LIMIT 1");
    $query->bind_param("i", $id);

    if ($query->execute()) {
        echo json_encode([
            "message" => "Produit supprimé avec succès !"
        ]);
    } else {
        throw new Exception($query->error);
    }

} catch (Exception $e) {

    http_response_code(500);
    echo json_encode([
        "message" => "Erreur serveur",
        "error" => $e->getMessage()
    ]);
}

$query->close();
$con->close();
