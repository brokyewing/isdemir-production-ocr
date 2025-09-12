package com.isdemir.stok.service;

import java.util.Map;

public interface DashboardService {
    Map<String, Object> getDashboardStats();
    Long getLowStockCount();
    Double getTotalStockValue();
    Long getTotalProductCount();
    Double getMonthlyRevenue();
    Long getTotalCategoryCount();
    Long getActiveProductCount();
}