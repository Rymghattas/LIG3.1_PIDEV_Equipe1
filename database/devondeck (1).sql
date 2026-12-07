-- ====================================================================
-- DevOnDeck - schéma propre + données de départ (MySQL / MariaDB)
-- Remplace l'ancien dump : supprime les tables en double (offer, organization)
-- et la colonne en double experiences.developer_id.
-- ATTENTION : supprime les anciennes tables et leurs données.
-- Import : phpMyAdmin > base devondeck > Importer
-- ====================================================================

CREATE DATABASE IF NOT EXISTS `devondeck` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `devondeck`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `applications`, `offer_skills`, `developer_skills`, `experiences`,
                     `offers`, `offer`, `organizations`, `organization`,
                     `developers`, `skills`, `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- ====================================================================
-- STRUCTURE
-- ====================================================================

CREATE TABLE `users` (
  `id_user` bigint(20) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL COMMENT 'Mot de passe hashé (BCrypt)',
  `role` enum('DEVELOPER','ORGANIZATION') NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `status` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `developers` (
  `id_developer` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_user` bigint(20) NOT NULL,
  `full_name` varchar(255) DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `bio` varchar(255) DEFAULT NULL,
  `niveau_etudes` varchar(255) DEFAULT NULL,
  `cv` varchar(255) DEFAULT NULL,
  `linkedin` varchar(255) DEFAULT NULL,
  `github` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_developer`),
  UNIQUE KEY `id_user` (`id_user`),
  CONSTRAINT `fk_developer_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `organizations` (
  `id_organization` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_user` bigint(20) NOT NULL,
  `name` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `sector` varchar(150) DEFAULT NULL,
  `website` varchar(500) DEFAULT NULL,
  `address` varchar(500) DEFAULT NULL,
  `country` varchar(120) DEFAULT NULL,
  `city` varchar(120) DEFAULT NULL,
  `organization_size` varchar(100) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id_organization`),
  UNIQUE KEY `id_user` (`id_user`),
  CONSTRAINT `fk_organization_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `skills` (
  `id_skill` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `category` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_skill`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `developer_skills` (
  `id_developer` bigint(20) NOT NULL,
  `id_skill` bigint(20) NOT NULL,
  `level` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_developer`,`id_skill`),
  KEY `fk_developer_skills_skill` (`id_skill`),
  CONSTRAINT `fk_developer_skills_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_developer_skills_skill` FOREIGN KEY (`id_skill`) REFERENCES `skills` (`id_skill`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `experiences` (
  `id_experience` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_developer` bigint(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `company` varchar(255) DEFAULT NULL,
  `position` varchar(150) DEFAULT NULL,
  `description` varchar(2000) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  PRIMARY KEY (`id_experience`),
  KEY `fk_experience_developer` (`id_developer`),
  CONSTRAINT `fk_experience_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `offers` (
  `id_offer` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_organization` bigint(20) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `contract_type` varchar(50) DEFAULT NULL,
  `work_mode` varchar(50) DEFAULT NULL,
  `study_level` varchar(100) DEFAULT NULL,
  `publication_date` date DEFAULT NULL,
  `deadline` date DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id_offer`),
  KEY `fk_offer_organization` (`id_organization`),
  CONSTRAINT `fk_offer_organization` FOREIGN KEY (`id_organization`) REFERENCES `organizations` (`id_organization`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `offer_skills` (
  `id_offer` bigint(20) NOT NULL,
  `id_skill` bigint(20) NOT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_offer`,`id_skill`),
  KEY `fk_offer_skills_skill` (`id_skill`),
  CONSTRAINT `fk_offer_skills_offer` FOREIGN KEY (`id_offer`) REFERENCES `offers` (`id_offer`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_offer_skills_skill` FOREIGN KEY (`id_skill`) REFERENCES `skills` (`id_skill`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `applications` (
  `id_application` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_developer` bigint(20) NOT NULL,
  `id_offer` bigint(20) NOT NULL,
  `cover_letter` varchar(255) DEFAULT NULL,
  `application_date` datetime NOT NULL DEFAULT current_timestamp(),
  `status` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_application`),
  UNIQUE KEY `uq_developer_offer` (`id_developer`,`id_offer`),
  KEY `fk_application_offer` (`id_offer`),
  CONSTRAINT `fk_application_developer` FOREIGN KEY (`id_developer`) REFERENCES `developers` (`id_developer`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_application_offer` FOREIGN KEY (`id_offer`) REFERENCES `offers` (`id_offer`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- DONNÉES DE DÉPART
-- ====================================================================

-- --- USERS (mots de passe BCrypt) ---
INSERT INTO `users` (`id_user`, `email`, `password`, `role`, `created_at`, `status`) VALUES
(1, 'rim.ghattas@isgb.ucar.tn', '$2a$10$/E9QSiUmMEdghVIzCtrGU.ttr.r4nESEyIATP0PSKAQbU.s9ESMVu', 'DEVELOPER',    '2026-11-26 12:20:19', 1),
(2, 'smart@gmail.com',          '$2a$10$KsOioY2qGPcI/k7Ev4XuDOvFPcI466Mvay5A.BeS3OFLcvyXGcLby', 'ORGANIZATION', '2026-12-06 13:36:17', 1),
(3, 'ahmed@gmail.com',          '$2a$10$h5R0cca79rRL0b13DsJc/.2P9W/ld9s6hBYoYLQRrE68/Rrqf7LFu', 'DEVELOPER',    '2026-12-06 14:27:26', 1),
(4, 'molka@gmail.com',          '$2a$10$bQ0o91/Jvuu8NF2uKwwRse.l39tGPjk5zJ4vlw7ChjzALpK712Wya', 'DEVELOPER',    '2026-12-06 14:29:21', 1),
(5, 'rahma.said@gmail.com',     '$2a$10$PJo5.g.K2NgR8CjXwRw1Qeg3N02TAd3X0vCl7NoJ3oUMtoel0/ig2', 'DEVELOPER',    '2026-12-06 14:31:22', 1),
(6, 'nada.banasr@isgb.ucar.tn', '$2a$10$Bi4Ir.RJ9PtzY/HV1FrAneYozn61JxZQotl1uXEz5U4BSw1I4Fsq.', 'DEVELOPER',    '2026-12-06 14:32:37', 1);

-- --- DEVELOPERS ---
INSERT INTO `developers` (`id_developer`, `id_user`, `full_name`, `birth_date`, `phone`, `bio`, `niveau_etudes`, `cv`, `linkedin`, `github`) VALUES
(1, 1, 'ghattas rim',     '2005-10-19', '+216 51358557', 'Etudiante BI',              'licence BI',                 NULL, '', ''),
(2, 3, 'ben selem ahmed', '2001-11-20', '+216 56999875', 'développeur web et mobile', 'ingénieur de developpement', NULL, '', ''),
(3, 4, 'ben ahmed molka', '1999-12-02', '+216 98774885', 'BI developeur',             'Master en BI',               NULL, '', ''),
(4, 5, 'said rahma',      '2005-12-15', '+216 78459230', 'Etudiante BI',              'licence BI',                 NULL, '', ''),
(5, 6, 'banasr nada',     '2005-06-27', '+216 78564923', '',                          'licence BI',                 NULL, '', '');

-- --- ORGANIZATIONS (avec country/city) ---
INSERT INTO `organizations`
  (`id_organization`, `id_user`, `name`, `description`, `sector`, `website`, `address`, `country`, `city`, `organization_size`, `phone`) VALUES
(1, 2, 'Smart',
 'Smart est une start up de consulting à tunis',
 'Informatique', '', 'lac 1', 'Tunisie', 'Tunis', '51-200 employés', '+216 71485962');

-- --- SKILLS ---
INSERT INTO `skills` (`id_skill`, `name`, `category`) VALUES
(1,  'React',      'Frontend'),
(2,  'PHP',        'Langage'),
(3,  'Java',       'Langage'),
(4,  'R',          'Langage'),
(5,  'C',          'Langage'),
(6,  'Python',     'Langage'),
(7,  'JavaScript', 'Langage'),
(8,  'Flutter',    'Framework'),
(9,  'C++',        'Langage'),
(10, 'Autre',      'Langage');

-- --- DEVELOPER_SKILLS ---
INSERT INTO `developer_skills` (`id_developer`, `id_skill`, `level`) VALUES
(1, 1, NULL),(1, 2, NULL),(1, 3, NULL),(1, 4, NULL),(1, 5, NULL),
(2, 1, NULL),(2, 2, NULL),(2, 3, NULL),(2, 5, NULL),(2, 6, NULL),(2, 7, NULL),(2, 8, NULL),
(3, 3, NULL),(3, 4, NULL),(3, 5, NULL),(3, 7, NULL),(3, 9, NULL),
(4, 1, NULL),(4, 2, NULL),(4, 3, NULL),(4, 6, NULL),(4, 10, NULL),
(5, 1, NULL),(5, 4, NULL),(5, 5, NULL),(5, 10, NULL);

-- --- EXPERIENCES ---
INSERT INTO `experiences` (`id_experience`, `id_developer`, `title`, `company`, `position`, `description`, `start_date`, `end_date`) VALUES
(1, 1, 'Expérience professionnelle', NULL, NULL, 'stage', NULL, NULL),
(2, 2, 'Expérience professionnelle', NULL, NULL, 'stage d\'été chez EY', NULL, NULL);

-- --- OFFERS ---
INSERT INTO `offers`
  (`id_offer`, `id_organization`, `title`, `description`, `city`, `contract_type`, `work_mode`, `study_level`, `publication_date`, `deadline`, `status`) VALUES
(1, 1, 'BI developer', 'competent en programmation avec Python', 'Tunis', 'Full-Time', 'Présentiel', 'Master', '2026-12-06', NULL, 'PUBLIEE');

-- --- OFFER_SKILLS (offre 1 : Python requis, Java optionnel) ---
INSERT INTO `offer_skills` (`id_offer`, `id_skill`, `is_required`) VALUES
(1, 6, 1),
(1, 3, 0);

-- ====================================================================
-- FIN
-- ====================================================================