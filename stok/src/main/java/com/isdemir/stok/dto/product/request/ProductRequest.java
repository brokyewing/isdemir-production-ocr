package com.isdemir.stok.dto.product.request;

import java.math.BigDecimal;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductRequest {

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
}