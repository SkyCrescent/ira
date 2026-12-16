<?php

header('Content-Type:application/json');

require_once "../connection.php";


try{


    if(
        !isset($_POST['id_agent']) ||
        !isset($_POST['date_jour']) ||
        !isset($_POST['heure_arrivee'])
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
    $heure_arrivee=$_POST['heure_arrivee'];


    $query=$con->prepare(
        "INSERT INTO presence_journaliere
        (id_agent, date_jour, heure_arrivee, statut)
        VALUES (?, ?, ?, 'EN_COURS')" );
    $query->bind_param(
        "sss",
        $id_agent, $date_jour, $heure_arrivee
    );
    $query->execute();
    echo json_encode([
        "success"=>true,
        "message"=>"Agent ajoutée"
    ]);

}catch(Exception $e){
    echo json_encode([
        "success"=>false,
        "message"=>$e->getMessage()
    ]);


}

?>