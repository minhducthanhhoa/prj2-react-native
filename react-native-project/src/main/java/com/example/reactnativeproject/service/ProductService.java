package com.example.reactnativeproject.service;

import com.example.reactnativeproject.dto.resp.ProductDetailResponse;
import com.example.reactnativeproject.dto.resp.ProductResponse;
import com.example.reactnativeproject.entity.Product;
import com.example.reactnativeproject.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    @Autowired
    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<ProductResponse> findAllProducts() {
        return productRepository.findAll().stream()
                .map(this::mapToProductResponse)
                .toList();
    }

    public Optional<ProductDetailResponse> findProductDetailById(Integer id) {
        return productRepository.findById(id)
                .map(this::mapToProductDetailResponse);
    }

    private ProductResponse mapToProductResponse(Product product) {
        return new ProductResponse(
                product.getProductId(),
                product.getProductName(),
                product.getPrice(),
                product.getImageUrl()
        );
    }

    private ProductDetailResponse mapToProductDetailResponse(Product product) {
        return new ProductDetailResponse(
                product.getProductId(),
                product.getProductName(),
                product.getDescription(),
                product.getPrice(),
                product.getStockQuantity(),
                product.getCategoryId(),
                product.getImageUrl()
        );
    }
}