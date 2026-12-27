-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 19, 2026 at 03:36 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `devondeck`
--

-- --------------------------------------------------------

--
-- Table structure for table `applications`
--

CREATE TABLE `applications` (
  `id_application` bigint(20) NOT NULL,
  `id_developer` bigint(20) NOT NULL,
  `id_offer` bigint(20) NOT NULL,
  `cover_letter` varchar(255) DEFAULT NULL,
  `application_date` datetime NOT NULL DEFAULT current_timestamp(),
  `status` varchar(255) DEFAULT NULL,
  `cover_letter_file` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `applications`
--

INSERT INTO `applications` (`id_application`, `id_developer`, `id_offer`, `cover_letter`, `application_date`, `status`, `cover_letter_file`) VALUES
(1, 6, 2, 'je veut postuler sur ce poste', '2026-12-17 19:19:45', 'EN_ATTENTE', NULL),
(2, 8, 1, 'Bonjour, je suis très intéressé(e) par cette offre. Mes compétences correspondent au profil recherché et je serais ravi(e) de contribuer à votre équipe. Je reste disponible pour un entretien. Cordialement.', '2026-12-17 23:02:56', 'EN_ATTENTE', NULL),
(3, 8, 6, 'Bonjour, je suis très intéressé(e) par cette offre. Mes compétences correspondent au profil recherché et je serais ravi(e) de contribuer à votre équipe. Je reste disponible pour un entretien. Cordialement.', '2026-12-17 23:15:35', 'ACCEPTEE', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `developers`
--

CREATE TABLE `developers` (
  `id_developer` bigint(20) NOT NULL,
  `id_user` bigint(20) NOT NULL,
  `full_name` varchar(255) DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `bio` varchar(255) DEFAULT NULL,
  `niveau_etudes` varchar(255) DEFAULT NULL,
  `cv` varchar(255) DEFAULT NULL,
  `linkedin` varchar(255) DEFAULT NULL,
  `github` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `developers`
--

INSERT INTO `developers` (`id_developer`, `id_user`, `full_name`, `birth_date`, `phone`, `bio`, `niveau_etudes`, `cv`, `linkedin`, `github`) VALUES
(1, 1, 'ghattas rim', '2005-10-19', '+216 51358557', 'Etudiante BI', 'licence BI', NULL, '', ''),
(2, 3, 'ben selem ahmed', '2001-11-20', '+216 56999875', 'développeur web et mobile', 'ingénieur de developpement', 'cv_2_1797430294380.pdf', NULL, NULL),
(3, 4, 'ben ahmed molka', '1999-12-02', '+216 98774885', 'BI developeur', 'Master en BI', NULL, '', ''),
(4, 5, 'said rahma', '2005-12-15', '+216 78459230', 'Etudiante BI', 'licence BI', NULL, NULL, NULL),
(5, 6, 'banasr nada', '2005-06-27', '+216 78564923', 'Etudiante BI', 'licence BI', NULL, NULL, NULL),
(6, 10, 'ben hamed lina', '2005-11-03', '+216 58777489', 'Etudiante BI', 'licence BI', NULL, '', ''),
(7, 11, 'ben ibrahim samar', '2005-11-02', '+216 57489556', 'Etudiante BI', 'licence BI', NULL, '', ''),
(8, 12, 'yekken mariem', '2005-08-11', '+216 97884556', 'Etudiante BI', 'licence BI', NULL, '', '');

-- --------------------------------------------------------

--
-- Table structure for table `developer_skills`
--

CREATE TABLE `developer_skills` (
  `id_developer` bigint(20) NOT NULL,
  `id_skill` bigint(20) NOT NULL,
  `level` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `developer_skills`
--

INSERT INTO `developer_skills` (`id_developer`, `id_skill`, `level`) VALUES
(1, 1, NULL),
(1, 2, NULL),
(1, 3, NULL),
(1, 4, NULL),
(1, 5, NULL),
(2, 2, NULL),
(2, 3, NULL),
(2, 5, NULL),
(2, 6, NULL),
(2, 7, NULL),
(2, 8, NULL),
(2, 11, NULL),
(3, 3, NULL),
(3, 4, NULL),
(3, 5, NULL),
(3, 7, NULL),
(3, 9, NULL),
(4, 2, NULL),
(4, 3, NULL),
(4, 4, NULL),
(4, 5, NULL),
(4, 6, NULL),
(4, 11, NULL),
(5, 3, NULL),
(5, 4, NULL),
(5, 5, NULL),
(5, 11, NULL),
(6, 1, NULL),
(6, 2, NULL),
(6, 4, NULL),
(6, 5, NULL),
(6, 6, NULL),
(6, 10, NULL),
(6, 11, NULL),
(7, 1, NULL),
(7, 2, NULL),
(7, 3, NULL),
(7, 4, NULL),
(7, 7, NULL),
(7, 10, NULL),
(7, 11, NULL),
(8, 1, NULL),
(8, 3, NULL),
(8, 4, NULL),
(8, 5, NULL),
(8, 6, NULL),
(8, 10, NULL),
(8, 11, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `evaluations`
--

CREATE TABLE `evaluations` (
  `id_evaluation` bigint(20) NOT NULL,
  `comment` varchar(1000) NOT NULL,
  `date_evaluation` datetime(6) DEFAULT NULL,
  `rating` int(11) NOT NULL,
  `status` enum('APPROUVEE','EN_ATTENTE','REFUSEE') NOT NULL,
  `developer_id` bigint(20) NOT NULL,
  `reviewer_id` bigint(20) NOT NULL,
  `motif_refus` varchar(500) DEFAULT NULL,
  `date_moderation` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `evaluations`
--

INSERT INTO `evaluations` (`id_evaluation`, `comment`, `date_evaluation`, `rating`, `status`, `developer_id`, `reviewer_id`, `motif_refus`, `date_moderation`) VALUES
(2, 'hhhhhhhhhh hhhhhhhhhhhh hhhhhhhhh', '2026-12-19 15:32:07.000000', 5, 'REFUSEE', 1, 5, 'Le commentaire contient des propos injurieux ou diffamatoires.', '2026-12-19 15:33:11');

-- --------------------------------------------------------

--
-- Table structure for table `experiences`
--

CREATE TABLE `experiences` (
  `id_experience` bigint(20) NOT NULL,
  `id_developer` bigint(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `company` varchar(255) DEFAULT NULL,
  `position` varchar(150) DEFAULT NULL,
  `description` varchar(2000) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `experiences`
--

INSERT INTO `experiences` (`id_experience`, `id_developer`, `title`, `company`, `position`, `description`, `start_date`, `end_date`) VALUES
(1, 1, 'Expérience professionnelle', NULL, NULL, 'stage', NULL, NULL),
(2, 2, 'Expérience professionnelle', NULL, NULL, 'stage d\'été chez EY', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id_notification` bigint(20) NOT NULL,
  `date_creation` datetime(6) NOT NULL,
  `id_user` bigint(20) NOT NULL,
  `lue` bit(1) NOT NULL,
  `message` varchar(255) NOT NULL,
  `type` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id_notification`, `date_creation`, `id_user`, `lue`, `message`, `type`) VALUES
(1, '2026-12-17 22:49:56.000000', 1, b'0', 'Ceci est un test', 'TEST'),
(2, '2026-12-17 23:02:55.789395', 2, b'0', 'yekken mariem a postulé à votre offre : BI developer', 'NOUVELLE_CANDIDATURE'),
(3, '2026-12-17 23:15:34.547272', 13, b'0', 'yekken mariem a postulé à votre offre : Développeur Full Stack', 'NOUVELLE_CANDIDATURE'),
(4, '2026-12-17 23:17:12.144173', 12, b'1', 'Votre candidature pour « Développeur Full Stack » a été acceptée.', 'CANDIDATURE_ACCEPTEE');

-- --------------------------------------------------------

--
-- Table structure for table `offers`
--

CREATE TABLE `offers` (
  `id_offer` bigint(20) NOT NULL,
  `id_organization` bigint(20) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `contract_type` varchar(255) DEFAULT NULL,
  `work_mode` varchar(255) DEFAULT NULL,
  `study_level` varchar(255) DEFAULT NULL,
  `publication_date` date DEFAULT NULL,
  `deadline` date DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `urgent` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `offers`
--

INSERT INTO `offers` (`id_offer`, `id_organization`, `title`, `description`, `city`, `contract_type`, `work_mode`, `study_level`, `publication_date`, `deadline`, `status`, `urgent`) VALUES
(1, 1, 'BI developer', 'competent en programmation avec Python', 'Tunis', 'Full-Time', 'Présentiel', 'Master', '2026-12-06', NULL, 'PUBLIEE', 0),
(2, 3, 'Chargé(e) de Developpement (H/F)', 'Missions principales:\n-Analyser les ventes, les performances commerciales et le comportement des clients.\n-Concevoir et automatiser les tableaux de bord et les reportings (KPI).\n-Identifier les tendances, les écarts et les opportunités d\'amélioration\nExigences de l\'emploi:\n-Maîtrise des outils d\'analyse statistique.\n-Connaissances en Intelligence Artificielle et automatisation.', 'Tunis', 'Full-Time', 'Présentiel', 'Master', '2026-12-07', NULL, 'PUBLIEE', 0),
(3, 4, 'Stagiaire PFE développement mobile', 'Infoprodigital propose un stage PFE portant sur la conception et le développement d\'une application mobile intelligente', 'Tunis', 'Stage', 'Présentiel', 'Licence', '2026-12-17', NULL, 'PUBLIEE', 0),
(4, 4, 'Data Analyst (H/F)', 'Dans le cadre de notre développement, nous recherchons un(e) Data Analyst pour rejoindre notre équipe.', 'Tunis', 'Full-Time', 'Hybride', 'Master', '2026-12-17', NULL, 'PUBLIEE', 0),
(5, 1, 'Stage PFE Data Scientist', 'Le rôle de stagiaire PFE Data Scientist est crucial pour notre entreprise. Vous serez chargé de travailler sur des projets de data science et d\'analyser des données,', 'Tunis', 'Stage', 'Hybride', 'Master', '2026-12-17', NULL, 'PUBLIEE', 0),
(6, 5, 'Développeur Full Stack', 'Rejoindre CAFPI Tunisie, c’est intégrer un environnement structuré, dynamique et en pleine croissance, où la rigueur et l’esprit d’équipe contribuent à la réussite collective', 'Tunis', 'Full-Time', 'Présentiel', 'Tous niveaux', '2026-12-17', NULL, 'PUBLIEE', 0);

-- --------------------------------------------------------

--
-- Table structure for table `offer_skills`
--

CREATE TABLE `offer_skills` (
  `id_offer` bigint(20) NOT NULL,
  `id_skill` bigint(20) NOT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `offer_skills`
--

INSERT INTO `offer_skills` (`id_offer`, `id_skill`, `is_required`) VALUES
(1, 3, 0),
(1, 6, 1),
(3, 8, 1),
(4, 6, 1),
(4, 12, 1),
(5, 4, 1),
(5, 12, 1),
(5, 13, 1),
(6, 5, 1),
(6, 11, 1),
(6, 13, 1);

-- --------------------------------------------------------

--
-- Table structure for table `organizations`
--

CREATE TABLE `organizations` (
  `id_organization` bigint(20) NOT NULL,
  `id_user` bigint(20) NOT NULL,
  `name` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `sector` varchar(255) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `country` varchar(255) DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `organization_size` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `organizations`
--

INSERT INTO `organizations` (`id_organization`, `id_user`, `name`, `description`, `sector`, `website`, `address`, `country`, `city`, `organization_size`, `phone`) VALUES
(1, 2, 'Smart', 'Smart est une start up de consulting à tunis', 'Informatique', '', 'lac 1', 'Tunisie', 'Tunis', '51-200 employés', '+216 71485962'),
(2, 7, 'TunisiaDev', 'société de formation et conseil et mise en place des systèmes de management de la securité', 'Informatique', NULL, 'Beja', NULL, NULL, '201-500 employés', '+216 25788447'),
(3, 8, 'X-tern', 'X-TERN est une société dynamique et innovante spécialisée dans l’externalisation des tâches opérationnelles pour ses clients : vente, après-vente services juridiques.', 'Finance', 'https://www.x-tern.com/', 'Centre Urban Nord', NULL, NULL, '11-50 employés', '+216 78999556'),
(4, 9, 'Infopro digital', 'Infopro Digital est un groupe B2B spécialiste de l’information et des technologies. Présent dans 21 pays, dont la Tunisie, le groupe comprend 4 000 collaborateurs de 80 nationalités.', 'Informatique', 'https://www.infopro-digital.com/fr', 'La Charguia II, Tunis, Tunisie', NULL, NULL, '51-200 employés', '+216 75602317'),
(5, 13, 'CAFPI', 'CAFPI s\'est construit autour d\'une idée simple : rendre le crédit accessible à tous dans les meilleures conditions d\'emprunt. Et depuis plusieurs générations, CAFPI est le leader français du courtage en crédits, totalement indépendant en capital pour être vraiment à votre service.', 'Commerce', 'https://www.cafpi.fr/', 'Les Berges du lac 1,Tunis,Tunisie', NULL, NULL, '501-1000 employés', '+216 57844966');

-- --------------------------------------------------------

--
-- Table structure for table `profile_images`
--

CREATE TABLE `profile_images` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `image_data` longblob NOT NULL,
  `profile_id` bigint(20) NOT NULL,
  `profile_type` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_profile_image_owner` (`profile_type`, `profile_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `skills`
--

CREATE TABLE `skills` (
  `id_skill` bigint(20) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `category` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `skills`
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
(10, 'Autre', 'Langage'),
(11, 'Spring boot', 'Framework'),
(12, 'Power BI', 'Compétence'),
(13, 'SQL', 'Compétence');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id_user` bigint(20) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL COMMENT 'Mot de passe hashé (BCrypt)',
  `role` enum('DEVELOPER','ORGANIZATION','ADMIN') NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id_user`, `email`, `password`, `role`, `created_at`, `status`) VALUES
(1, 'rim.ghattas@isgb.ucar.tn', '$2a$10$/E9QSiUmMEdghVIzCtrGU.ttr.r4nESEyIATP0PSKAQbU.s9ESMVu', 'DEVELOPER', '2026-11-26 12:20:19', 1),
(2, 'smart@gmail.com', '$2a$10$KsOioY2qGPcI/k7Ev4XuDOvFPcI466Mvay5A.BeS3OFLcvyXGcLby', 'ORGANIZATION', '2026-12-06 13:36:17', 1),
(3, 'ahmed@gmail.com', '$2a$10$h5R0cca79rRL0b13DsJc/.2P9W/ld9s6hBYoYLQRrE68/Rrqf7LFu', 'DEVELOPER', '2026-12-06 14:27:26', 1),
(4, 'molka@gmail.com', '$2a$10$bQ0o91/Jvuu8NF2uKwwRse.l39tGPjk5zJ4vlw7ChjzALpK712Wya', 'DEVELOPER', '2026-12-06 14:29:21', 1),
(5, 'rahma.said@gmail.com', '$2a$10$PJo5.g.K2NgR8CjXwRw1Qeg3N02TAd3X0vCl7NoJ3oUMtoel0/ig2', 'DEVELOPER', '2026-12-06 14:31:22', 1),
(6, 'nada.banasr@isgb.ucar.tn', '$2a$10$Bi4Ir.RJ9PtzY/HV1FrAneYozn61JxZQotl1uXEz5U4BSw1I4Fsq.', 'DEVELOPER', '2026-12-06 14:32:37', 1),
(7, 'tunisiadev@gmail.com', '$2a$10$QlwT76/lBZYmvyEpUSVuo.2sKvb0hobOfEPx9rRQyLxFdXPjZ43q6', 'ORGANIZATION', '2026-12-07 11:04:11', 1),
(8, 'x-tern@gmail.com', '$2a$10$ssk/NotDE7KCI6TOzjeqde/VWXa5jSCkRazEwYuk/6.KZE9Ozd/mS', 'ORGANIZATION', '2026-12-07 11:07:14', 1),
(9, 'infoprodigital@gmail.com', '$2a$10$zpHtPzBT16Q18KQwNEIu3ulh2rwo231hacIV/pnCBPE.vaa3Ggh6S', 'ORGANIZATION', '2026-12-16 13:22:10', 1),
(10, 'lina.benhamed@isgb.ucar.tn', '$2a$10$fF0PWJAUUCwduMzU6O.Oju3HoR384wMzwOKNoNNobt9fytwL61liW', 'DEVELOPER', '2026-12-16 15:16:12', 1),
(11, 'samar.benibrahim@isgb.ucar.tn', '$2a$10$X9Ypb8YLHm4e915y094UB.Kxu/W.w0zBHTErlWDCB2lRoIuVQuo52', 'DEVELOPER', '2026-12-16 15:18:59', 1),
(12, 'mariem.yekken@isgb.ucar.tn', '$2a$10$qERBED0i0VGZaYW0Q.M9iuKOYWi88/6PedUXEi4bYAASyIYswK63q', 'DEVELOPER', '2026-12-16 15:20:37', 1),
(13, 'cafpi@gmail.com', '$2a$10$uilA6oyGbte.QlfuJLgGv.WOEDOMu7x/fI3L8nJ5rR.4H1TEnlhEa', 'ORGANIZATION', '2026-12-17 21:02:17', 1),
(14, 'admin@devondeck.com', '$2a$10$vZZocPadta.Z0.zwkGwAgO206Xws9ceom18wCa0AtGxewbSdw7W2e', 'ADMIN', '2026-12-18 19:57:04', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `applications`
--
ALTER TABLE `applications`
  ADD PRIMARY KEY (`id_application`),
  ADD UNIQUE KEY `uq_developer_offer` (`id_developer`,`id_offer`),
  ADD KEY `fk_application_offer` (`id_offer`);

--
-- Indexes for table `developers`
--
ALTER TABLE `developers`
  ADD PRIMARY KEY (`id_developer`),
  ADD UNIQUE KEY `id_user` (`id_user`);

--
-- Indexes for table `developer_skills`
--
ALTER TABLE `developer_skills`
  ADD PRIMARY KEY (`id_developer`,`id_skill`),
  ADD KEY `fk_developer_skills_skill` (`id_skill`);

--
-- Indexes for table `evaluations`
--
ALTER TABLE `evaluations`
  ADD PRIMARY KEY (`id_evaluation`),
  ADD KEY `FKjn0o79b0e8i3ch581ljqi75wq` (`developer_id`),
  ADD KEY `FKfusbp2bta530netjce6yrt4gd` (`reviewer_id`);

--
-- Indexes for table `experiences`
--
ALTER TABLE `experiences`
  ADD PRIMARY KEY (`id_experience`),
  ADD KEY `fk_experience_developer` (`id_developer`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id_notification`);

--
-- Indexes for table `offers`
--
ALTER TABLE `offers`
  ADD PRIMARY KEY (`id_offer`),
  ADD KEY `fk_offer_organization` (`id_organization`);

--
-- Indexes for table `offer_skills`
--
ALTER TABLE `offer_skills`
  ADD PRIMARY KEY (`id_offer`,`id_skill`),
  ADD KEY `fk_offer_skills_skill` (`id_skill`);

--
-- Indexes for table `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`id_organization`),
  ADD UNIQUE KEY `id_user` (`id_user`);

--
-- Indexes for table `skills`
--
ALTER TABLE `skills`
  ADD PRIMARY KEY (`id_skill`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `applications`
--
ALTER TABLE `applications`
  MODIFY `id_application` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `developers`
--
ALTER TABLE `developers`
  MODIFY `id_developer` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `evaluations`
--
ALTER TABLE `evaluations`
  MODIFY `id_evaluation` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `experiences`
--
ALTER TABLE `experiences`
  MODIFY `id_experience` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id_notification` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `offers`
--
ALTER TABLE `offers`
  MODIFY `id_offer` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `organizations`
--
ALTER TABLE `organizations`
  MODIFY `id_organization` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `skills`
--
ALTER TABLE `skills`
  MODIFY `id_skill` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id_user` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `applications`
--
ALTER TABLE `applications`
  ADD CONSTRAINT `fk_application_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_application_offer` FOREIGN KEY (`id_offer`) REFERENCES `offers` (`id_offer`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `developers`
--
ALTER TABLE `developers`
  ADD CONSTRAINT `fk_developer_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `developer_skills`
--
ALTER TABLE `developer_skills`
  ADD CONSTRAINT `fk_developer_skills_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_developer_skills_skill` FOREIGN KEY (`id_skill`) REFERENCES `skills` (`id_skill`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `evaluations`
--
ALTER TABLE `evaluations`
  ADD CONSTRAINT `FKfusbp2bta530netjce6yrt4gd` FOREIGN KEY (`reviewer_id`) REFERENCES `users` (`id_user`),
  ADD CONSTRAINT `FKjn0o79b0e8i3ch581ljqi75wq` FOREIGN KEY (`developer_id`) REFERENCES `developers` (`id_developer`);

--
-- Constraints for table `experiences`
--
ALTER TABLE `experiences`
  ADD CONSTRAINT `fk_experience_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `offers`
--
ALTER TABLE `offers`
  ADD CONSTRAINT `fk_offer_organization` FOREIGN KEY (`id_organization`) REFERENCES `organizations` (`id_organization`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `offer_skills`
--
ALTER TABLE `offer_skills`
  ADD CONSTRAINT `fk_offer_skills_offer` FOREIGN KEY (`id_offer`) REFERENCES `offers` (`id_offer`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_offer_skills_skill` FOREIGN KEY (`id_skill`) REFERENCES `skills` (`id_skill`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `organizations`
--
ALTER TABLE `organizations`
  ADD CONSTRAINT `fk_organization_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
