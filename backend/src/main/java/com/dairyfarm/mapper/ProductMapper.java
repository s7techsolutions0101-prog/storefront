package com.dairyfarm.mapper;

import com.dairyfarm.dto.CategoryDto;
import com.dairyfarm.dto.ProductDto;
import com.dairyfarm.dto.ProductRequest;
import com.dairyfarm.entity.Product;
import com.dairyfarm.entity.ProductCategory;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    public ProductDto toDto(Product product) {
        return new ProductDto(
                product.getId(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getName(),
                product.getDescription(),
                product.getDetails(),
                product.getPrice(),
                product.getUnit(),
                product.getStockQuantity(),
                product.isAvailable(),
                product.isFeatured(),
                product.getImageUrl());
    }

    public CategoryDto toDto(ProductCategory category) {
        return new CategoryDto(category.getId(), category.getName(), category.getSlug());
    }

    /** Copies the editable fields of a request onto a new or existing product. */
    public void apply(ProductRequest request, ProductCategory category, Product product) {
        product.setCategory(category);
        product.setName(request.name().trim());
        product.setDescription(request.description().trim());
        product.setDetails(request.details() == null ? "" : request.details().trim());
        product.setPrice(request.price());
        product.setUnit(request.unit().trim());
        product.setStockQuantity(request.stockQuantity());
        product.setAvailable(request.available());
        product.setFeatured(request.featured());
        if (request.imageUrl() != null) {
            product.setImageUrl(request.imageUrl().trim());
        }
    }
}
