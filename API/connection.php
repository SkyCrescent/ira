<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept");

//$dbname = "u661559168_prccf";
//$host = "localhost";
//$username = "u661559168_SkyCrescent13";
//$password = "SkyCrescent1234(";

$dbname ="ira";
$host="localhost";
$username ="root";
$password="";





$con = mysqli_connect($host, $username, $password, $dbname);

if (!$con) {
    http_response_code(500);
    echo json_encode([
        "message" => "Erreur connexion base de données",
        "error" => mysqli_connect_error()
    ]);
    exit;
}
