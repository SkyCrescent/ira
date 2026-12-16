-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mer. 16 déc. 2026 à 07:40
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `ira`
--

-- --------------------------------------------------------

--
-- Structure de la table `agent`
--

CREATE TABLE `agent` (
  `id` int(11) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `prenom` varchar(255) NOT NULL,
  `numero` varchar(255) NOT NULL,
  `poste` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `code_perso` varchar(255) NOT NULL,
  `statut` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `agent`
--

INSERT INTO `agent` (`id`, `nom`, `prenom`, `numero`, `poste`, `email`, `code_perso`, `statut`) VALUES
(2, 'Nounga', 'Freze Crescent', '06264645', 'sdfd', 'fcdd@gmail.com', '202DF', 'Actif'),
(3, 'sffds', 'dsfed', '5545454', 'DRGH', 'dfdfgsd@gmail.com', 'FDFD575', 'Actif'),
(4, 'Sky', 'dsfdgf', '012121', 'cvbc', 'cvcvv@gmail.com', '021214', 'Actif');

-- --------------------------------------------------------

--
-- Structure de la table `entreprise`
--

CREATE TABLE `entreprise` (
  `id` int(11) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `adresse` varchar(255) NOT NULL,
  `name_admin` varchar(255) NOT NULL,
  `password_admin` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `historique_absence`
--

CREATE TABLE `historique_absence` (
  `id` int(11) NOT NULL,
  `id_agent` varchar(255) NOT NULL,
  `motif` varchar(255) NOT NULL,
  `date_debut` varchar(255) NOT NULL,
  `date_fin` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `statut` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `historique_absence`
--

INSERT INTO `historique_absence` (`id`, `id_agent`, `motif`, `date_debut`, `date_fin`, `description`, `statut`) VALUES
(1, '2', 'Congé annuel', '2026-12-03', '2026-12-30', 'sdsdfs', 'EN_ATTENTE'),
(2, '3', 'Congé annuel', '2026-12-03', '2026-12-10', 'vie', 'ACCEPTEE');

-- --------------------------------------------------------

--
-- Structure de la table `motifs`
--

CREATE TABLE `motifs` (
  `id` int(11) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `presence_journaliere`
--

CREATE TABLE `presence_journaliere` (
  `id` int(11) NOT NULL,
  `id_agent` varchar(255) NOT NULL,
  `date_jour` varchar(255) NOT NULL,
  `heure_arrivee` varchar(255) NOT NULL,
  `heure_fin` varchar(255) NOT NULL,
  `statut` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `presence_journaliere`
--

INSERT INTO `presence_journaliere` (`id`, `id_agent`, `date_jour`, `heure_arrivee`, `heure_fin`, `statut`) VALUES
(1, '2', '2026-12-05', '01:57', '02:35', 'TERMINE'),
(3, '3', '2026-12-05', '02:37', '02:37', 'TERMINE'),
(4, '2', '2026-12-06', '19:56', '19:56', 'TERMINE'),
(5, '3', '2026-12-06', '20:42', '', 'EN_COURS'),
(6, '2', '2026-12-07', '23:22', '', 'EN_COURS'),
(7, '2', '2026-12-11', '16:32', '16:32', 'TERMINE'),
(8, '3', '2026-12-11', '16:59', '16:59', 'TERMINE'),
(9, '2', '2026-12-01', '06:45:00', '16:00:00', 'TERMINE'),
(10, '2', '2026-12-02', '07:15:00', '16:10:00', 'TERMINE'),
(11, '2', '2026-12-03', '06:50:00', '16:05:00', 'TERMINE'),
(12, '2', '2026-12-04', '07:30:00', '16:20:00', 'TERMINE'),
(13, '2', '2026-12-07', '06:55:00', '16:00:00', 'TERMINE'),
(14, '2', '2026-12-08', '07:10:00', '16:15:00', 'TERMINE'),
(15, '2', '2026-12-09', '06:40:00', '16:00:00', 'TERMINE'),
(16, '2', '2026-12-10', '07:25:00', '16:30:00', 'TERMINE'),
(17, '2', '2026-12-11', '06:50:00', '16:00:00', 'TERMINE'),
(18, '2', '2026-12-14', '07:05:00', '09:56', 'TERMINE'),
(19, '3', '2026-12-01', '07:10:00', '16:00:00', 'TERMINE'),
(20, '3', '2026-12-02', '06:40:00', '16:05:00', 'TERMINE'),
(21, '3', '2026-12-03', '07:20:00', '16:10:00', 'TERMINE'),
(22, '3', '2026-12-04', '06:55:00', '16:00:00', 'TERMINE'),
(23, '3', '2026-12-07', '07:35:00', '16:20:00', 'TERMINE'),
(24, '3', '2026-12-08', '06:50:00', '16:00:00', 'TERMINE'),
(25, '3', '2026-12-09', '07:05:00', '16:15:00', 'TERMINE'),
(26, '3', '2026-12-10', '06:45:00', '16:00:00', 'TERMINE'),
(27, '3', '2026-12-11', '07:25:00', '16:30:00', 'TERMINE'),
(28, '3', '2026-12-14', '06:50:00', '', 'EN_COURS'),
(29, '4', '2026-12-14', '08:48', '08:48', 'TERMINE');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `agent`
--
ALTER TABLE `agent`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `entreprise`
--
ALTER TABLE `entreprise`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `historique_absence`
--
ALTER TABLE `historique_absence`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `motifs`
--
ALTER TABLE `motifs`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `presence_journaliere`
--
ALTER TABLE `presence_journaliere`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `agent`
--
ALTER TABLE `agent`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `entreprise`
--
ALTER TABLE `entreprise`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `historique_absence`
--
ALTER TABLE `historique_absence`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `motifs`
--
ALTER TABLE `motifs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `presence_journaliere`
--
ALTER TABLE `presence_journaliere`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
