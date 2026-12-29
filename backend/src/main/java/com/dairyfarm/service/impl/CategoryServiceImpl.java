package com.dairyfarm.service.impl;

import com.dairyfarm.dto.CategoryDto;
import com.dairyfarm.dto.CategoryRequest;
import com.dairyfarm.entity.ProductCategory;
import com.dairyfarm.exception.ConflictException;
import com.dairyfarm.mapper.ProductMapper;
import com.dairyfarm.repository.ProductCategoryRepository;
import com.dairyfarm.service.CategoryService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final ProductCategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    public CategoryServiceImpl(ProductCategoryRepository categoryRepository, ProductMapper productMapper) {
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryDto> list() {
        return categoryRepository.findAllByOrderBySortOrderAsc().stream().map(productMapper::toDto).toList();
    }

    @Override
    @Transactional
    public CategoryDto create(CategoryRequest request) {
        String name = request.name().trim();
        String slug = name.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (slug.isEmpty() || categoryRepository.existsByNameIgnoreCase(name) || categoryRepository.existsBySlug(slug)) {
            throw new ConflictException("A category with this name already exists");
        }
        ProductCategory category = new ProductCategory();
        category.setName(name);
        category.setSlug(slug);
        category.setSortOrder((int) categoryRepository.count() + 1);
        return productMapper.toDto(categoryRepository.save(category));
    }
}
