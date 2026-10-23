package com.isdemir.stok.dto.product.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponse {

    private Long id;
    private String productCode;
    private String name;
    private String description;
    private String category;
    private BigDecimal unitPrice;
    private Integer stockQuantity;
    private Integer minimumStock;
    private String customerName;
    private BigDecimal weightTon;
    private BigDecimal pricePerTon;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}