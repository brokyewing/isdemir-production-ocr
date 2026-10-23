package com.isdemir.stok.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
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
import java.util.concurrent.TimeUnit;

@Service
public class OcrService {

    private static final Logger log = LoggerFactory.getLogger(OcrService.class);

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${ocr.python.executable:python}")
    private String pythonExecutable;

    @Value("${ocr.script.path:../ocr/run_ocr.py}")
    private String pythonScriptPath;

    @Value("${ocr.upload.dir:../ocr/uploads}")
    private String uploadDir;

    @Value("${ocr.timeout.seconds:60}")
    private long timeoutSeconds;

    public OcrService() {
        // Create upload directory if it doesnt exist
        File directory = new File(uploadDir);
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
        Path tempFilePath = Paths.get(uploadDir, tempFileName);

        try {
            Files.write(tempFilePath, file.getBytes());

            // 2. Run the Python script
            String absoluteImagePath = tempFilePath.toAbsolutePath().toString();
            String absoluteScriptPath = Paths.get(pythonScriptPath).toAbsolutePath().toString();

            // Execute python command
            ProcessBuilder processBuilder = new ProcessBuilder(pythonExecutable, absoluteScriptPath, absoluteImagePath);

            // Set the working directory to the script's directory so model files can be found
            File scriptDir = Paths.get(pythonScriptPath).getParent().toFile();
            if (scriptDir != null) {
                processBuilder.directory(scriptDir.getAbsoluteFile());
            }

            Process process = processBuilder.start();

            // 3. Read Output from Python script
            StringBuilder output = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream(), "UTF-8"))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    output.append(line);
                }
            }

            StringBuilder errorOutput = new StringBuilder();
            try (BufferedReader errorReader = new BufferedReader(new InputStreamReader(process.getErrorStream(), "UTF-8"))) {
                String line;
                while ((line = errorReader.readLine()) != null) {
                    errorOutput.append(line).append("\n");
                }
            }

            boolean finished = process.waitFor(timeoutSeconds, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                throw new RuntimeException("Python script zaman aşımına uğradı (" + timeoutSeconds + " sn)");
            }

            int exitCode = process.exitValue();

            if (exitCode != 0) {
                log.error("OCR Script Error Output: {}", errorOutput);
                throw new RuntimeException("Python script hatası (exit code: " + exitCode + "): " + errorOutput.toString().trim());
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
                log.error("Raw OCR Output: {}", jsonResult);
                throw new RuntimeException("JSON ayrıştırma hatası: " + e.getMessage() + " | Raw: " + jsonResult);
            }

        } finally {
            // Clean up the temporary file
            try {
                Files.deleteIfExists(tempFilePath);
            } catch (IOException e) {
                log.warn("Geçici dosya silinemedi: {}", tempFilePath, e);
            }
        }
    }
}