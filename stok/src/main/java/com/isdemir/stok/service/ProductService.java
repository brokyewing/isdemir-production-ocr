package com.isdemir.stok.service;

import java.util.List;

import com.isdemir.stok.dto.product.request.ProductRequest;
import com.isdemir.stok.dto.product.response.ProductResponse;

public interface ProductService {

    ProductResponse createProduct(ProductRequest request);
    ProductResponse getProductById(Long id);
    ProductResponse getProductByCode(String productCode);
    List<ProductResponse> getAllProducts();
    ProductResponse updateProduct(Long id, ProductRequest request);
    void deleteProduct(Long id);

    List<ProductResponse> searchProductsByName(String name);
    List<ProductResponse> getProductsByCategory(String category);

    ProductResponse updateStock(Long id, Integer newQuantity);

    List<String> getAllCategories();
    Long getTotalProductCount();
}
