package com.dairyfarm.service;

import com.dairyfarm.dto.CategoryDto;
import com.dairyfarm.dto.CategoryRequest;
import java.util.List;

public interface CategoryService {
    List<CategoryDto> list();
    CategoryDto create(CategoryRequest request);
}
