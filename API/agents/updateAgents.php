<?php

header('Content-Type:application/json');

require_once "../connection.php";

 try{
    $id=$_POST['id'];
     $nom=$_POST['nom'];
     $prenom=$_POST['prenom'];
     $numero=$_POST['numero'];
     $email=$_POST['email'];
     $code_perso=$_POST['code_perso'];
     //$statut=$_POST['statut'];
     $poste=$_POST['poste'];
     $statut="Actif";
    $query=$con->prepare(
        "UPDATE agent SET nom=?, prenom=?, numero=?, email=? , code_perso=? , statut=? , poste=?    WHERE id=?"
    );
    $query->bind_param(
        "sssssssi",
        $prenom,
        $nom,
        $numero,
        $email,
        $code_perso,
        $statut,
        $poste,
        $id
    );
    $query->execute();
    echo json_encode([
        "success"=>true,
        "message"=>"Actualité modifiée"
    ]);
}catch(Exception $e){
    echo json_encode([
        "success"=>false,
        "message"=>$e->getMessage()
    ]);
}
?>