package com.isdemir.stok.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OcrService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    // The directory where Python script resides (relative to the stok directory)
    private final String OCR_DIR = "../ocr";
    private final String UPLOAD_DIR = "../ocr/uploads";
    private final String PYTHON_SCRIPT = "run_ocr.py";

    public OcrService() {
        // Create upload directory if it doesnt exist
        File directory = new File(UPLOAD_DIR);
        if (!directory.exists()) {
            directory.mkdirs();
        }
    }

    public List<String> processImage(MultipartFile file) throws Exception {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Yüklenen dosya boş.");
        }

        // 1. Save the file temporarily
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".jpg";

        String tempFileName = UUID.randomUUID().toString() + fileExtension;
        Path tempFilePath = Paths.get(UPLOAD_DIR, tempFileName);

        try {
            Files.write(tempFilePath, file.getBytes());

            // 2. Run the Python script
            String absoluteImagePath = tempFilePath.toAbsolutePath().toString();
            String absoluteScriptPath = Paths.get(OCR_DIR, PYTHON_SCRIPT).toAbsolutePath().toString();

            // Execute python command
            ProcessBuilder processBuilder = new ProcessBuilder("python", absoluteScriptPath, absoluteImagePath);

            // Set the working directory to the ocr directory so digit.pt can be found
            processBuilder.directory(new File(Paths.get(OCR_DIR).toAbsolutePath().toString()));

            Process process = processBuilder.start();

            // 3. Read Output from Python script
            StringBuilder output = new StringBuilder();
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream(), "UTF-8"));
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line);
            }

            StringBuilder errorOutput = new StringBuilder();
            BufferedReader errorReader = new BufferedReader(new InputStreamReader(process.getErrorStream(), "UTF-8"));
            while ((line = errorReader.readLine()) != null) {
                errorOutput.append(line).append("\n");
            }

            int exitCode = process.waitFor();

            if (exitCode != 0) {
                System.err.println("OCR Script Error Output: " + errorOutput.toString());
                throw new RuntimeException("Python script hatası: " + errorOutput.toString());
            }

            // 4. Parse the JSON result
            String jsonResult = output.toString();
            if (jsonResult.isEmpty()) {
                throw new RuntimeException("Python scriptinden boş yanıt döndü.");
            }

            try {
                JsonNode rootNode = objectMapper.readTree(jsonResult);

                if (rootNode.has("error")) {
                    throw new RuntimeException(rootNode.get("error").asText());
                }

                List<String> detectedNumbers = new ArrayList<>();
                if (rootNode.has("results")) {
                    for (JsonNode node : rootNode.get("results")) {
                        detectedNumbers.add(node.asText());
                    }
                }

                return detectedNumbers;

            } catch (Exception e) {
                System.err.println("Raw OCR Output: " + jsonResult);
                throw new RuntimeException("JSON ayrıştırma hatası: " + e.getMessage() + " | Raw: " + jsonResult);
            }

        } finally {
            // Clean up the temporary file
            try {
                Files.deleteIfExists(tempFilePath);
            } catch (IOException e) {
                System.err.println("Geçici dosya silinemedi: " + tempFilePath.toString());
            }
        }
    }
}
