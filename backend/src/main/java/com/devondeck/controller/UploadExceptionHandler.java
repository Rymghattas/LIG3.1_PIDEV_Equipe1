package com.devondeck.controller;

import java.util.Map;

import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class UploadExceptionHandler {

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> fichierTropVolumineux() {
        return ResponseEntity.status(HttpStatusCode.valueOf(413))
                .body(Map.of("message", "La lettre de motivation ne doit pas dépasser 5 Mo."));
    }
}
