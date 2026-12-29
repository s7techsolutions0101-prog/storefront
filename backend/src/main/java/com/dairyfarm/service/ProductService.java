package com.dairyfarm.service;

import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.dto.ProductDto;
import com.dairyfarm.dto.ProductRequest;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface ProductService {
    PageResponse<ProductDto> list(Long categoryId, String search, Pageable pageable);
    List<ProductDto> featured();
    ProductDto get(Long id);
    List<ProductDto> related(Long id);
    ProductDto create(ProductRequest request);
    ProductDto update(Long id, ProductRequest request);
    ProductDto uploadImage(Long id, MultipartFile file);
    void delete(Long id);
}
