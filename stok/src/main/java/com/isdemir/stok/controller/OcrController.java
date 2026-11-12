package com.isdemir.stok.controller;

import com.isdemir.stok.service.OcrService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ocr")
public class OcrController {

    private final OcrService ocrService;

    @Autowired
    public OcrController(OcrService ocrService) {
        this.ocrService = ocrService;
    }

    @GetMapping("/samples")
    public ResponseEntity<Map<String, Object>> listSamples() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("samples", ocrService.listSamples());
        return ResponseEntity.ok(body);
    }

    @GetMapping("/samples/{sampleId}/image")
    public ResponseEntity<Resource> getSampleImage(@PathVariable String sampleId) {
        Path path = ocrService.getSampleImagePath(sampleId);
        if (path == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .body(new FileSystemResource(path));
    }

    @PostMapping("/process-sample/{sampleId}")
    public ResponseEntity<Map<String, Object>> processSample(@PathVariable String sampleId) {
        try {
            Map<String, Object> result = ocrService.processSample(sampleId);
            result.put("message", "Örnek slab görseli YOLOv8 ile başarıyla işlendi.");
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    @PostMapping("/process")
    public ResponseEntity<?> processImage(@RequestParam("image") MultipartFile imageFile) {
        try {
            Map<String, Object> result = ocrService.processImageDetailed(imageFile);
            result.put("message", "Görsel başarıyla işlendi.");
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "error", e.getMessage()));
        } catch (Exception e) {
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
