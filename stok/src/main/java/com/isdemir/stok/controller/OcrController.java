package com.isdemir.stok.controller;

import com.isdemir.stok.service.OcrService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ocr")
@CrossOrigin(origins = "http://localhost:3000") // React frontend port
public class OcrController {

    private final OcrService ocrService;

    @Autowired
    public OcrController(OcrService ocrService) {
        this.ocrService = ocrService;
    }

    @PostMapping("/process")
    public ResponseEntity<?> processImage(@RequestParam("image") MultipartFile imageFile) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<String> detectedNumbers = ocrService.processImage(imageFile);
            
            response.put("success", true);
            response.put("detectedNumbers", detectedNumbers);
            response.put("message", "Görsel başarıyla işlendi.");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
