package com.isdemir.stok.service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isdemir.stok.dto.product.request.ProductRequest;
import com.isdemir.stok.dto.product.response.ProductResponse;
import com.isdemir.stok.entity.Product;
import com.isdemir.stok.repository.ProductRepository;

@Service
public class ProductServiceImpl implements ProductService {
    
    @Autowired
    private ProductRepository productRepository;
    
    @Override
    public ProductResponse createProduct(ProductRequest request) {
        Product product = new Product();
        product.setProductCode(request.getProductCode());
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setCategory(request.getCategory());
        product.setUnitPrice(request.getUnitPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setMinimumStock(request.getMinimumStock());
        
        Product savedProduct = productRepository.save(product);
        return convertToResponse(savedProduct);
    }
    
    @Override
    public ProductResponse getProductById(Long id) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isPresent()) {
            return convertToResponse(product.get());
        }
        return null;
    }
    
    @Override
    public ProductResponse getProductByCode(String productCode) {
        Optional<Product> product = productRepository.findByProductCode(productCode);
        if (product.isPresent()) {
            return convertToResponse(product.get());
        }
        return null;
    }
    
    @Override
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll()
            .stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    @Override
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Optional<Product> existingProduct = productRepository.findById(id);
        if (existingProduct.isPresent()) {
            Product product = existingProduct.get();
            product.setProductCode(request.getProductCode());
            product.setName(request.getName());
            product.setDescription(request.getDescription());
            product.setCategory(request.getCategory());
            product.setUnitPrice(request.getUnitPrice());
            product.setStockQuantity(request.getStockQuantity());
            product.setMinimumStock(request.getMinimumStock());
            
            Product updatedProduct = productRepository.save(product);
            return convertToResponse(updatedProduct);
        }
        return null;
    }
    
    @Override
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
    
    @Override
    public List<ProductResponse> searchProductsByName(String name) {
        return productRepository.findByNameContainingIgnoreCase(name)
            .stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    @Override
    public List<ProductResponse> getProductsByCategory(String category) {
        return productRepository.findByCategory(category)
            .stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    @Override
    public ProductResponse updateStock(Long id, Integer newQuantity) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isPresent()) {
            Product p = product.get();
            p.setStockQuantity(newQuantity);
            Product updated = productRepository.save(p);
            return convertToResponse(updated);
        }
        return null;
    }
    
    @Override
    public List<String> getAllCategories() {
        return productRepository.findAllCategories();
    }
    
    @Override
    public Long getTotalProductCount() {
        return productRepository.count();
    }

    private ProductResponse convertToResponse(Product product) {
        return new ProductResponse(
            product.getId(),
            product.getProductCode(),
            product.getName(),
            product.getDescription(),
            product.getCategory(),
            product.getUnitPrice(),
            product.getStockQuantity(),
            product.getMinimumStock(),
            product.getCreatedAt(),
            product.getUpdatedAt()
        );
    }
}
