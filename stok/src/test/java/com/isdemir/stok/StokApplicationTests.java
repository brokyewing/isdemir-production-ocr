package com.isdemir.stok;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:isdemir_test;DB_CLOSE_DELAY=-1;MODE=PostgreSQL",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "ocr.script.path=../ocr/run_ocr.py",
        "ocr.upload.dir=target/ocr-test-uploads"
})
class StokApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthAndSeededProductsAndCategoriesWork() throws Exception {
        mockMvc.perform(get("/api/dashboard/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(10))));

        mockMvc.perform(get("/api/products/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasItem("Yassı Çelik Slab")));

        mockMvc.perform(get("/api/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts", greaterThanOrEqualTo(10)))
                .andExpect(jsonPath("$.totalValue", greaterThan(0.0)));
    }

    @Test
    void authLoginAndRegisterWithBcryptWork() throws Exception {
        // Seeded admin login
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"admin123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.role").value("ADMIN"));

        // Wrong password fails
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"wrongpass\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false));

        // Register new user
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"muhendis1\",\"password\":\"sifre123\",\"email\":\"muhendis1@isdemir.com.tr\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.role").value("USER"));
    }

    @Test
    void ocrSamplesAndSampleProcessingWork() throws Exception {
        mockMvc.perform(get("/api/ocr/samples"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.samples", hasSize(4)))
                .andExpect(jsonPath("$.samples[0].id").value("saha_istif_1"));

        mockMvc.perform(post("/api/ocr/process-sample/saha_istif_2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.detectedNumbers", hasItem("5220845 21030")));
    }
}
