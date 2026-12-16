<?php

require_once 'connection.php';
$answer = array();

if (isset($_POST['username'], $_POST['password'])) {

    $username = $_POST['username'];
    $password = $_POST['password'];

    $query = $con->prepare("SELECT id, poste_agent, actif, password FROM agent WHERE username = ?");
    $query->bind_param("s", $username);

    if ($query->execute()) {
        $query->store_result();

        if ($query->num_rows == 1) {
            $query->bind_result($id, $poste_agent, $actif, $db_password);
            $query->fetch();

            if ($password === $db_password) {

                $profile = array(
                    'id' => $id,
                    'poste_agent' => $poste_agent,
                    'actif' => $actif
                );

                $answer['error'] = false;
                $answer['recu'] = $profile;

            } else {
                $answer['error'] = true;
                $answer['recu'] = "Mot de passe incorrect";
            }

        } else {
            $answer['error'] = true;
            $answer['recu'] = "Nom d'utilisateur non trouvé";
        }

    } else {
        $answer['error'] = true;
        $answer['recu'] = "Erreur avec la commande";
    }

} else {
    $answer['error'] = true;
    $answer['recu'] = "Champs manquants";
}

echo json_encode($answer);