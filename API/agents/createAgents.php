<?php

header('Content-Type:application/json');

require_once "../connection.php";


try{


    if(
        !isset($_POST['nom']) ||
        !isset($_POST['prenom']) ||
        !isset($_POST['numero']) ||
        !isset($_POST['email']) ||
        !isset($_POST['code_perso']) ||
        !isset($_POST['statut']) ||
        !isset($_POST['poste'])
    ){
        http_response_code(400);
        echo json_encode([
            "success"=>false,
            "message"=>"Champs manquants"
        ]);
        exit;
    }

    $nom=$_POST['nom'];
    $prenom=$_POST['prenom'];
    $numero=$_POST['numero'];
    $email=$_POST['email'];
    $code_perso=$_POST['code_perso'];
    $statut=$_POST['statut'];
    $poste=$_POST['poste'];

    $query=$con->prepare(
        "INSERT INTO agent(nom,prenom,numero,email,code_perso,statut,poste) VALUES(?,?,?,?,?,?,?)");
    $query->bind_param(
        "sssssss",
        $nom,
        $prenom,
        $numero,
        $email,
        $code_perso,
        $statut,
        $poste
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