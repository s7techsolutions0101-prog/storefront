package com.dairyfarm.service.impl;

import com.dairyfarm.dto.PageResponse;
import com.dairyfarm.dto.ProductDto;
import com.dairyfarm.dto.ProductRequest;
import com.dairyfarm.entity.Product;
import com.dairyfarm.entity.ProductCategory;
import com.dairyfarm.exception.ResourceNotFoundException;
import com.dairyfarm.mapper.ProductMapper;
import com.dairyfarm.repository.OrderItemRepository;
import com.dairyfarm.repository.ProductCategoryRepository;
import com.dairyfarm.repository.ProductRepository;
import com.dairyfarm.service.FileStorageService;
import com.dairyfarm.service.ProductService;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository categoryRepository;
    private final OrderItemRepository orderItemRepository;
    private final FileStorageService fileStorageService;
    private final ProductMapper productMapper;

    public ProductServiceImpl(
            ProductRepository productRepository,
            ProductCategoryRepository categoryRepository,
            OrderItemRepository orderItemRepository,
            FileStorageService fileStorageService,
            ProductMapper productMapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.orderItemRepository = orderItemRepository;
        this.fileStorageService = fileStorageService;
        this.productMapper = productMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductDto> list(Long categoryId, String search, Pageable pageable) {
        String term = search == null || search.isBlank() ? null : search.trim();
        return PageResponse.of(productRepository.search(categoryId, term, pageable), productMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> featured() {
        return productRepository.findByFeaturedTrueOrderByNameAsc().stream().map(productMapper::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProductDto get(Long id) {
        return productMapper.toDto(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> related(Long id) {
        Product product = find(id);
        return productRepository.findTop4ByCategoryIdAndIdNotOrderByNameAsc(product.getCategory().getId(), id).stream()
                .map(productMapper::toDto)
                .toList();
    }

    @Override
    @Transactional
    public ProductDto create(ProductRequest request) {
        Product product = new Product();
        productMapper.apply(request, category(request.categoryId()), product);
        return productMapper.toDto(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductDto update(Long id, ProductRequest request) {
        Product product = find(id);
        productMapper.apply(request, category(request.categoryId()), product);
        return productMapper.toDto(product);
    }

    @Override
    @Transactional
    public ProductDto uploadImage(Long id, MultipartFile file) {
        Product product = find(id);
        product.setImageUrl(fileStorageService.storeImage(file));
        return productMapper.toDto(product);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Product product = find(id);
        // Past orders keep their own copy of the name and price, so only the link is cleared.
        orderItemRepository.detachProduct(id);
        productRepository.delete(product);
    }

    private Product find(Long id) {
        return productRepository.findWithCategoryById(id).orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    private ProductCategory category(Long id) {
        return categoryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }
}
