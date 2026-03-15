package com.examly.springapp.controller;

import com.examly.springapp.model.ClaimDocument;
import com.examly.springapp.service.FileStorageService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api")
public class DocumentController {
    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/claims/{claimId}/documents")
    public ResponseEntity<ClaimDocument> uploadFile(@PathVariable Long claimId,
            @RequestParam("file") MultipartFile file) {
        ClaimDocument doc = fileStorageService.storeFile(file, claimId);
        // Manual fraud detection - triggered by user via separate endpoint
        return ResponseEntity.ok(doc);
    }

    @GetMapping("/claims/{claimId}/documents")
    public List<ClaimDocument> getDocuments(@PathVariable Long claimId) {
        return fileStorageService.getDocumentsByClaim(claimId);
    }

    @GetMapping("/documents/{fileName:.+}")
    public ResponseEntity<byte[]> downloadFile(@PathVariable String fileName, HttpServletRequest request) {
        
        ClaimDocument doc = fileStorageService.loadDocument(fileName);
        byte[] data = doc.getFileData();

        String contentType = doc.getFileType();
        if (contentType == null) {
            contentType = "application/octet-stream";
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getDocumentName() + "\"")
                .body(data);
    }
}
