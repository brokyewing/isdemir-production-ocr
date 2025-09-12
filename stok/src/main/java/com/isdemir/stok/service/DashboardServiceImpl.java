package com.isdemir.stok.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isdemir.stok.repository.ProductRepository;

@Service
public class DashboardServiceImpl implements DashboardService {

    @Autowired
    private ProductRepository productRepository;

    @Override
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalProducts", getTotalProductCount());
        stats.put("totalValue", getTotalStockValue());
        stats.put("activeProducts", getActiveProductCount());

        return stats;
    }

    @Override
    public Long getTotalProductCount() {
        return productRepository.count();
    }

    @Override
    public Long getLowStockCount() {
        return (long) productRepository.findLowStockProducts().size();
    }

    @Override
    public Double getTotalStockValue() {
        return productRepository.findAll().stream()
                .mapToDouble(product -> {
                    if (product.getStockQuantity() != null && product.getUnitPrice() != null) {
                        return product.getStockQuantity() * product.getUnitPrice().doubleValue();
                    }
                    return 0.0;
                })
                .sum();
    }

    @Override
    public Double getMonthlyRevenue() {
        Double totalValue = getTotalStockValue();
        return totalValue * 0.05;
    }

    public Long getTotalCategoryCount() {
        return (long) productRepository.findAllCategories().size();
    }

    public Long getActiveProductCount() {
        return productRepository.findAll().stream()
                .filter(product -> product.getStockQuantity() != null && product.getStockQuantity() > 0)
                .count();
    }
}