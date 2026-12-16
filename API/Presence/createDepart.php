
<?php

header('Content-Type: application/json');

require_once "../connection.php";

try{


    if(
        !isset($_POST['id_agent']) ||
        !isset($_POST['date_jour']) ||
        !isset($_POST['heure_fin'])
    ){
        http_response_code(400);
        echo json_encode([
            "success"=>false,
            "message"=>"Champs manquants"
        ]);
        exit;
    }

    $id_agent=$_POST['id_agent'];
    $date_jour=$_POST['date_jour'];
    $heure_fin=$_POST['heure_fin'];

    $query = $con->prepare(
        "UPDATE presence_journaliere
        SET heure_fin = ?, statut = 'TERMINE'
        WHERE id_agent = ?
        AND date_jour = ? "
    );

    $query->bind_param(
        "sss",
        $heure_fin, $id_agent, $date_jour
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