-- phpMyAdmin SQL Dump
-- version 5.1.2
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : dim. 06 déc. 2026 à 13:34
-- Version du serveur : 5.7.24
-- Version de PHP : 8.3.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `devondeck`
--

-- --------------------------------------------------------

--
-- Structure de la table `applications`
--

CREATE TABLE `applications` (
  `id_application` bigint(20) NOT NULL,
  `id_developer` bigint(20) NOT NULL,
  `id_offer` bigint(20) NOT NULL,
  `cover_letter` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `application_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `developers`
--

CREATE TABLE `developers` (
  `id_developer` bigint(20) NOT NULL,
  `id_user` bigint(20) NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bio` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `niveau_etudes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cv` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `linkedin` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `github` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `developers`
--

INSERT INTO `developers` (`id_developer`, `id_user`, `full_name`, `birth_date`, `phone`, `bio`, `niveau_etudes`, `cv`, `linkedin`, `github`) VALUES
(1, 1, 'ghattas rim', '2005-10-19', '+216 51358557', 'Etudiante BI', 'licence BI', NULL, '', ''),
(2, 3, 'ben selem ahmed', '2001-11-20', '+216 56999875', 'développeur web et mobile', 'ingénieur de developpement', NULL, '', ''),
(3, 4, 'ben ahmed molka', '1999-12-02', '+216 98774885', 'BI developeur', 'Master en BI', NULL, '', ''),
(4, 5, 'said rahma', '2005-12-15', '+216 78459230', 'Etudiante BI', 'licence BI', NULL, '', ''),
(5, 6, 'banasr nada', '2005-06-27', '+216 78564923', '', 'licence BI', NULL, '', '');

-- --------------------------------------------------------

--
-- Structure de la table `developer_skills`
--

CREATE TABLE `developer_skills` (
  `id_developer` bigint(20) NOT NULL,
  `id_skill` bigint(20) NOT NULL,
  `level` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `developer_skills`
--

INSERT INTO `developer_skills` (`id_developer`, `id_skill`, `level`) VALUES
(1, 1, NULL),
(1, 2, NULL),
(1, 3, NULL),
(1, 4, NULL),
(1, 5, NULL),
(2, 1, NULL),
(2, 2, NULL),
(2, 3, NULL),
(2, 5, NULL),
(2, 6, NULL),
(2, 7, NULL),
(2, 8, NULL),
(3, 3, NULL),
(3, 4, NULL),
(3, 5, NULL),
(3, 7, NULL),
(3, 9, NULL),
(4, 1, NULL),
(4, 2, NULL),
(4, 3, NULL),
(4, 6, NULL),
(4, 10, NULL),
(5, 1, NULL),
(5, 4, NULL),
(5, 5, NULL),
(5, 10, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `experiences`
--

CREATE TABLE `experiences` (
  `id_experience` bigint(20) NOT NULL,
  `id_developer` bigint(20) NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `company` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `position` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(2000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `experiences`
--

INSERT INTO `experiences` (`id_experience`, `id_developer`, `title`, `company`, `position`, `description`, `start_date`, `end_date`) VALUES
(1, 1, 'Expérience professionnelle', NULL, NULL, 'stage', NULL, NULL),
(2, 2, 'Expérience professionnelle', NULL, NULL, 'stage d\'été chez EY', NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `offers`
--

CREATE TABLE `offers` (
  `id_offer` bigint(20) NOT NULL,
  `id_organization` bigint(20) NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `city` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contract_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `work_mode` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `study_level` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `publication_date` date DEFAULT NULL,
  `deadline` date DEFAULT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `offers`
--

INSERT INTO `offers` (`id_offer`, `id_organization`, `title`, `description`, `city`, `contract_type`, `work_mode`, `study_level`, `publication_date`, `deadline`, `status`) VALUES
(1, 1, 'BI developer', 'competent en programmation avec Python', 'Tunis', 'Full-Time', 'Présentiel', 'Master', '2026-12-06', NULL, 'PUBLIEE');

-- --------------------------------------------------------

--
-- Structure de la table `offer_skills`
--

CREATE TABLE `offer_skills` (
  `id_offer` bigint(20) NOT NULL,
  `id_skill` bigint(20) NOT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `organizations`
--

CREATE TABLE `organizations` (
  `id_organization` bigint(20) NOT NULL,
  `id_user` bigint(20) NOT NULL,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `sector` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `website` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `organization_size` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `organizations`
--

INSERT INTO `organizations` (`id_organization`, `id_user`, `name`, `description`, `sector`, `website`, `address`, `phone`, `organization_size`) VALUES
(1, 2, 'Smart', 'Smart est une start up de consulting à tunis', 'Informatique', '', 'lac 1', '+216 71485962', '51-200 employés');

-- --------------------------------------------------------

--
-- Structure de la table `skills`
--

CREATE TABLE `skills` (
  `id_skill` bigint(20) NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `skills`
--

INSERT INTO `skills` (`id_skill`, `name`, `category`) VALUES
(1, 'React', 'Frontend'),
(2, 'PHP', 'Langage'),
(3, 'Java', 'Langage'),
(4, 'R', 'Langage'),
(5, 'C', 'Langage'),
(6, 'Python', 'Langage'),
(7, 'JavaScript', 'Langage'),
(8, 'Flutter', 'Framework'),
(9, 'C++', 'Langage'),
(10, 'Autre', 'Langage');

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id_user` bigint(20) NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Mot de passe hashé (BCrypt)',
  `role` enum('DEVELOPER','ORGANIZATION') COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id_user`, `email`, `password`, `role`, `created_at`, `status`) VALUES
(1, 'rim.ghattas@isgb.ucar.tn', '$2a$10$/E9QSiUmMEdghVIzCtrGU.ttr.r4nESEyIATP0PSKAQbU.s9ESMVu', 'DEVELOPER', '2026-11-26 12:20:19', 1),
(2, 'smart@gmail.com', '$2a$10$KsOioY2qGPcI/k7Ev4XuDOvFPcI466Mvay5A.BeS3OFLcvyXGcLby', 'ORGANIZATION', '2026-12-06 13:36:17', 1),
(3, 'ahmed@gmail.com', '$2a$10$h5R0cca79rRL0b13DsJc/.2P9W/ld9s6hBYoYLQRrE68/Rrqf7LFu', 'DEVELOPER', '2026-12-06 14:27:26', 1),
(4, 'molka@gmail.com', '$2a$10$bQ0o91/Jvuu8NF2uKwwRse.l39tGPjk5zJ4vlw7ChjzALpK712Wya', 'DEVELOPER', '2026-12-06 14:29:21', 1),
(5, 'rahma.said@gmail.com', '$2a$10$PJo5.g.K2NgR8CjXwRw1Qeg3N02TAd3X0vCl7NoJ3oUMtoel0/ig2', 'DEVELOPER', '2026-12-06 14:31:22', 1),
(6, 'nada.banasr@isgb.ucar.tn', '$2a$10$Bi4Ir.RJ9PtzY/HV1FrAneYozn61JxZQotl1uXEz5U4BSw1I4Fsq.', 'DEVELOPER', '2026-12-06 14:32:37', 1);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `applications`
--
ALTER TABLE `applications`
  ADD PRIMARY KEY (`id_application`),
  ADD UNIQUE KEY `uq_developer_offer` (`id_developer`,`id_offer`),
  ADD KEY `fk_application_offer` (`id_offer`);

--
-- Index pour la table `developers`
--
ALTER TABLE `developers`
  ADD PRIMARY KEY (`id_developer`),
  ADD UNIQUE KEY `id_user` (`id_user`);

--
-- Index pour la table `developer_skills`
--
ALTER TABLE `developer_skills`
  ADD PRIMARY KEY (`id_developer`,`id_skill`),
  ADD KEY `fk_developer_skills_skill` (`id_skill`);

--
-- Index pour la table `experiences`
--
ALTER TABLE `experiences`
  ADD PRIMARY KEY (`id_experience`),
  ADD KEY `fk_experience_developer` (`id_developer`);

--
-- Index pour la table `offers`
--
ALTER TABLE `offers`
  ADD PRIMARY KEY (`id_offer`),
  ADD KEY `fk_offer_organization` (`id_organization`);

--
-- Index pour la table `offer_skills`
--
ALTER TABLE `offer_skills`
  ADD PRIMARY KEY (`id_offer`,`id_skill`),
  ADD KEY `fk_offer_skills_skill` (`id_skill`);

--
-- Index pour la table `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`id_organization`),
  ADD UNIQUE KEY `id_user` (`id_user`);

--
-- Index pour la table `skills`
--
ALTER TABLE `skills`
  ADD PRIMARY KEY (`id_skill`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `applications`
--
ALTER TABLE `applications`
  MODIFY `id_application` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `developers`
--
ALTER TABLE `developers`
  MODIFY `id_developer` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `experiences`
--
ALTER TABLE `experiences`
  MODIFY `id_experience` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `offers`
--
ALTER TABLE `offers`
  MODIFY `id_offer` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `organizations`
--
ALTER TABLE `organizations`
  MODIFY `id_organization` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `skills`
--
ALTER TABLE `skills`
  MODIFY `id_skill` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id_user` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `applications`
--
ALTER TABLE `applications`
  ADD CONSTRAINT `fk_application_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_application_offer` FOREIGN KEY (`id_offer`) REFERENCES `offers` (`id_offer`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `developers`
--
ALTER TABLE `developers`
  ADD CONSTRAINT `fk_developer_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `developer_skills`
--
ALTER TABLE `developer_skills`
  ADD CONSTRAINT `fk_developer_skills_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_developer_skills_skill` FOREIGN KEY (`id_skill`) REFERENCES `skills` (`id_skill`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `experiences`
--
ALTER TABLE `experiences`
  ADD CONSTRAINT `fk_experience_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `offers`
--
ALTER TABLE `offers`
  ADD CONSTRAINT `fk_offer_organization` FOREIGN KEY (`id_organization`) REFERENCES `organizations` (`id_organization`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `offer_skills`
--
ALTER TABLE `offer_skills`
  ADD CONSTRAINT `fk_offer_skills_offer` FOREIGN KEY (`id_offer`) REFERENCES `offers` (`id_offer`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_offer_skills_skill` FOREIGN KEY (`id_skill`) REFERENCES `skills` (`id_skill`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `organizations`
--
ALTER TABLE `organizations`
  ADD CONSTRAINT `fk_organization_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
