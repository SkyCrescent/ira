<?php

header('Content-Type:application/json');

require_once "../connection.php";


try{


    if(
        !isset($_POST['id_agent']) ||
        !isset($_POST['motif']) ||
        !isset($_POST['date_debut']) ||
        !isset($_POST['date_fin']) ||
        !isset($_POST['description']) ||
        !isset($_POST['statut'])
    ){
        http_response_code(400);
        echo json_encode([
            "success"=>false,
            "message"=>"Champs manquants"
        ]);
        exit;
    }

    $id_agent=$_POST['id_agent'];
    $motif=$_POST['motif'];
    $date_debut=$_POST['date_debut'];
    $date_fin=$_POST['date_fin'];
    $description=$_POST['description'];
    $statut=$_POST['statut'];


    $query=$con->prepare(
        "INSERT INTO historique_absence(id_agent,motif,date_debut,date_fin,description,statut) VALUES(?,?,?,?,?,?)");
    $query->bind_param(
        "ssssss",
        $id_agent,
        $motif,
        $date_debut,
        $date_fin,
        $description,
        $statut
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