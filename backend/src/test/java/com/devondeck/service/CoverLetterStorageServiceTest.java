package com.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

class CoverLetterStorageServiceTest {

    private static final byte[] PDF_CONTENT = "%PDF-1.7\nexample".getBytes(StandardCharsets.US_ASCII);

    @TempDir
    Path temporaryDirectory;

    private CoverLetterStorageService storageService;

    @BeforeEach
    void setUp() {
        storageService = new CoverLetterStorageService(temporaryDirectory.toString());
    }

    @Test
    void storesPdfWithGeneratedNameAndCanReadItBack() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "coverLetter", "motivation.pdf", "application/pdf", PDF_CONTENT);

        String storedName = storageService.stocker(file);

        assertTrue(storedName.matches("[0-9a-f-]{36}\\.pdf"));
        assertArrayEquals(PDF_CONTENT, Files.readAllBytes(temporaryDirectory.resolve(storedName)));
        assertArrayEquals(PDF_CONTENT, storageService.lire(storedName).getInputStream().readAllBytes());
    }

    @Test
    void rejectsNonPdfContentAndOversizedFiles() {
        MockMultipartFile invalidPdf = new MockMultipartFile(
                "coverLetter", "motivation.pdf", "application/pdf", "not a pdf".getBytes(StandardCharsets.US_ASCII));
        ResponseStatusException invalidException = assertThrows(
                ResponseStatusException.class,
                () -> storageService.stocker(invalidPdf));
        assertEquals(400, invalidException.getStatusCode().value());

        byte[] oversizedContent = new byte[5 * 1024 * 1024 + 1];
        MockMultipartFile oversizedPdf = new MockMultipartFile(
                "coverLetter", "motivation.pdf", "application/pdf", oversizedContent);
        ResponseStatusException sizeException = assertThrows(
                ResponseStatusException.class,
                () -> storageService.stocker(oversizedPdf));
        assertEquals(413, sizeException.getStatusCode().value());
    }

    @Test
    void rejectsPathsOutsideTheStorageDirectory() {
        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> storageService.lire("..\\..\\secret.pdf"));

        assertEquals(404, exception.getStatusCode().value());
    }
}
