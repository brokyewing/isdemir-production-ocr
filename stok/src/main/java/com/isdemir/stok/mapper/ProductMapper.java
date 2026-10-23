package com.isdemir.stok.mapper;

import com.isdemir.stok.dto.product.request.ProductRequest;
import com.isdemir.stok.dto.product.response.ProductResponse;
import com.isdemir.stok.entity.Product;

import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface ProductMapper {

    ProductMapper INSTANCE = Mappers.getMapper(ProductMapper.class);

    Product toEntity(ProductRequest request);

    ProductResponse toResponse(Product product);

    void updateEntityFromRequest(ProductRequest request, @MappingTarget Product product);
}