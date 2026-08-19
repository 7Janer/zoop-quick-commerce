package com.zoop.service;

import com.zoop.dto.CartDtos.*;
import com.zoop.entity.CartItem;
import com.zoop.entity.Product;
import com.zoop.entity.User;
import com.zoop.exception.ApiException;
import com.zoop.repository.CartItemRepository;
import com.zoop.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final CurrentUserService currentUserService;

    @Value("${app.delivery.flat-fee}")
    private BigDecimal flatFee;

    @Value("${app.delivery.free-above}")
    private BigDecimal freeAbove;

    public CartResponse getCart() {
        User user = currentUserService.getCurrentUser();
        return buildCartResponse(cartItemRepository.findByUserId(user.getId()));
    }

    @Transactional
    public CartResponse addItem(AddToCartRequest req) {
        User user = currentUserService.getCurrentUser();
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ApiException("Product not found", HttpStatus.NOT_FOUND));

        CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId())
                .orElseGet(() -> CartItem.builder().user(user).product(product).quantity(0)
                        .priceAtAddition(product.getPrice()).build());
        if (item.getPriceAtAddition() == null) {
            item.setPriceAtAddition(product.getPrice());
        }

        int qtyToAdd = req.quantity() == null ? 1 : req.quantity();
        item.setQuantity(item.getQuantity() + qtyToAdd);
        cartItemRepository.save(item);

        return getCart();
    }

    @Transactional
    public CartResponse updateItem(Long productId, UpdateQuantityRequest req) {
        User user = currentUserService.getCurrentUser();
        if (req.quantity() == null || req.quantity() <= 0) {
            cartItemRepository.deleteByUserIdAndProductId(user.getId(), productId);
        } else {
            CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), productId)
                    .orElseThrow(() -> new ApiException("Item not in cart", HttpStatus.NOT_FOUND));
            item.setQuantity(req.quantity());
            cartItemRepository.save(item);
        }
        return getCart();
    }

    @Transactional
    public CartResponse removeItem(Long productId) {
        User user = currentUserService.getCurrentUser();
        cartItemRepository.deleteByUserIdAndProductId(user.getId(), productId);
        return getCart();
    }

    @Transactional
    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserId(userId);
    }

    private CartResponse buildCartResponse(List<CartItem> items) {
        List<CartItemResponse> responses = items.stream().map(ci -> {
            BigDecimal currentPrice = ci.getProduct().getPrice();
            BigDecimal previousPrice = ci.getPriceAtAddition();
            boolean priceChanged = previousPrice != null && currentPrice.compareTo(previousPrice) != 0;
            return new CartItemResponse(
                    ci.getProduct().getId(), ci.getProduct().getName(), ci.getProduct().getImageUrl(),
                    ci.getProduct().getUnit(), currentPrice, previousPrice, priceChanged, ci.getQuantity(),
                    currentPrice.multiply(BigDecimal.valueOf(ci.getQuantity()))
            );
        }).toList();

        BigDecimal itemsTotal = responses.stream()
                .map(CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal deliveryFee = (itemsTotal.compareTo(BigDecimal.ZERO) == 0 || itemsTotal.compareTo(freeAbove) >= 0)
                ? BigDecimal.ZERO : flatFee;

        boolean hasPriceChanges = responses.stream().anyMatch(CartItemResponse::priceChanged);
        BigDecimal amountForFreeDelivery = itemsTotal.compareTo(freeAbove) >= 0
                ? BigDecimal.ZERO : freeAbove.subtract(itemsTotal);
        return new CartResponse(responses, itemsTotal, deliveryFee, itemsTotal.add(deliveryFee),
                hasPriceChanges, freeAbove, amountForFreeDelivery);
    }
}
