package com.devondeck.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CoverLetterStorageService {

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;
    private static final byte[] PDF_HEADER = "%PDF-".getBytes(StandardCharsets.US_ASCII);

    private final Path directory;

    public CoverLetterStorageService(
            @Value("${app.cover-letter-dir:uploads/cover-letters}") String uploadDirectory) {
        this.directory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
    }

    public String stocker(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Veuillez joindre votre lettre de motivation au format PDF.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatusCode.valueOf(413),
                    "La lettre de motivation ne doit pas dépasser 5 Mo.");
        }

        String originalName = file.getOriginalFilename();
        if (originalName == null
                || !originalName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La lettre de motivation doit être au format PDF.");
        }

        try (InputStream input = file.getInputStream()) {
            if (!containsPdfHeader(input.readNBytes(1024))) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Le fichier sélectionné n'est pas un document PDF valide.");
            }
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Impossible de lire la lettre de motivation.");
        }

        String storedName = UUID.randomUUID() + ".pdf";
        Path destination = directory.resolve(storedName);
        try {
            Files.createDirectories(directory);
            try (InputStream input = file.getInputStream()) {
                Files.copy(input, destination);
            }
        } catch (IOException e) {
            try {
                Files.deleteIfExists(destination);
            } catch (IOException cleanupError) {
                e.addSuppressed(cleanupError);
            }
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Impossible d'enregistrer la lettre de motivation.");
        }
        return storedName;
    }

    public Resource lire(String storedName) {
        Path file = resolve(storedName);
        if (file == null || !Files.isRegularFile(file) || !Files.isReadable(file)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Le fichier de lettre de motivation est introuvable sur le serveur.");
        }
        return new FileSystemResource(file);
    }

    public void supprimer(String storedName) {
        Path file = resolve(storedName);
        if (file == null) {
            return;
        }
        try {
            Files.deleteIfExists(file);
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Impossible de supprimer le fichier de lettre de motivation.");
        }
    }

    private Path resolve(String storedName) {
        if (storedName == null
                || !storedName.matches("(?i)[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\\.pdf")) {
            return null;
        }
        Path file = directory.resolve(storedName).normalize();
        return file.startsWith(directory) ? file : null;
    }

    private boolean containsPdfHeader(byte[] prefix) {
        for (int start = 0; start <= prefix.length - PDF_HEADER.length; start++) {
            boolean matches = true;
            for (int index = 0; index < PDF_HEADER.length; index++) {
                if (prefix[start + index] != PDF_HEADER[index]) {
                    matches = false;
                    break;
                }
            }
            if (matches) {
                return true;
            }
        }
        return false;
    }
}
