package com.isdemir.stok.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isdemir.stok.dto.product.request.ProductRequest;
import com.isdemir.stok.dto.product.response.ProductResponse;
import com.isdemir.stok.entity.Product;
import com.isdemir.stok.mapper.ProductMapper;
import com.isdemir.stok.repository.ProductRepository;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductMapper productMapper;

    @Override
    public ProductResponse createProduct(ProductRequest request) {
        Product product = productMapper.toEntity(request);
        Product savedProduct = productRepository.save(product);
        return productMapper.toResponse(savedProduct);
    }

    @Override
    public ProductResponse getProductById(Long id) {
        Optional<Product> product = productRepository.findById(id);
        return product.map(productMapper::toResponse).orElse(null);
    }

    @Override
    public ProductResponse getProductByCode(String productCode) {
        Optional<Product> product = productRepository.findByProductCode(productCode);
        return product.map(productMapper::toResponse).orElse(null);
    }

    @Override
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll()
            .stream()
            .map(productMapper::toResponse)
            .toList();
    }

    @Override
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Optional<Product> existingProduct = productRepository.findById(id);
        if (existingProduct.isPresent()) {
            Product product = existingProduct.get();
            productMapper.updateEntityFromRequest(request, product);
            Product updatedProduct = productRepository.save(product);
            return productMapper.toResponse(updatedProduct);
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
            .map(productMapper::toResponse)
            .toList();
    }

    @Override
    public List<ProductResponse> getProductsByCategory(String category) {
        return productRepository.findByCategory(category)
            .stream()
            .map(productMapper::toResponse)
            .toList();
    }

    @Override
    public ProductResponse updateStock(Long id, Integer newQuantity) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isPresent()) {
            Product p = product.get();
            p.setStockQuantity(newQuantity);
            Product updated = productRepository.save(p);
            return productMapper.toResponse(updated);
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
}