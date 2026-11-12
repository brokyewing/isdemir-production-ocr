package com.isdemir.stok.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.isdemir.stok.service.DashboardService;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/stats")
    public Map<String, Object> getDashboardStats() {
        return dashboardService.getDashboardStats();
    }

    @GetMapping("/low-stock-count")
    public Long getLowStockCount() {
        return dashboardService.getLowStockCount();
    }

    @GetMapping("/total-value")
    public Double getTotalStockValue() {
        return dashboardService.getTotalStockValue();
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "ok", "service", "isdemir-slab-tracking");
    }
}