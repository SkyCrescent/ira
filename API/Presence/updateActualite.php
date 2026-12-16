<?php

header('Content-Type:application/json');

require_once "../connection.php";

 try{
    $id=$_POST['id'];
    $media=$_POST['media'];
    $date=$_POST['date_post'];
    $titre=$_POST['titre'];
    $contenu=$_POST['contenu'];

    $query=$con->prepare(
        "UPDATE Presence SET ulr_media=?, date_post=?, titre=?, contenu=?    WHERE id=?"
    );
    $query->bind_param(
        "ssssi",
        $media,
        $date,
        $titre,
        $contenu,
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