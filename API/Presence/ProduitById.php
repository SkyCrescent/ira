<?php
require_once '../connection.php';
header('Content-Type: application/json');

try {

    // 🔐 Vérifier que l'ID est fourni
//    if (!isset($_POST['fournisseur'])) {
//        http_response_code(400);
//        echo json_encode([
//            "message" => "ID manquant !"
//        ]);
//        exit;
//    }

    //echo ($_POST['fournisseur']);

    $fournisseur = intval($_POST['fournisseur']);
    //$fournisseur = 2;

    // 🔹 Requête pour récupérer le produit
    $query = $con->prepare("SELECT * FROM produit WHERE fournisseur = ?");
    $query->bind_param("i", $fournisseur);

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
        "state" => "error",
        "message" => $e->getMessage()
    ]);
}

$query->close();
$con->close();
