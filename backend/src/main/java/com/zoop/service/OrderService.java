package com.zoop.service;

import com.zoop.dto.OrderDtos.*;
import com.zoop.entity.*;
import com.zoop.exception.ApiException;
import com.zoop.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final DarkStoreRepository darkStoreRepository;
    private final InventoryRepository inventoryRepository;
    private final RiderRepository riderRepository;
    private final CurrentUserService currentUserService;

    @Value("${app.delivery.flat-fee}")
    private BigDecimal flatFee;

    @Value("${app.delivery.free-above}")
    private BigDecimal freeAbove;

    @Value("${app.delivery.max-radius-km:12}")
    private double maxRadiusKm;

    @Value("${app.delivery.base-eta-minutes:10}")
    private int baseEtaMinutes;

    @Value("${app.delivery.minutes-per-km:2}")
    private double minutesPerKm;

    @Transactional(readOnly = true)
    public OrderPreviewResponse previewOrder(PlaceOrderRequest req) {
        validateServiceAreaDetails(req);
        User user = currentUserService.getCurrentUser();
        List<CartItem> cartItems = cartItemRepository.findByUserId(user.getId());
        if (cartItems.isEmpty()) {
            throw new ApiException("Your cart is empty", HttpStatus.BAD_REQUEST);
        }

        StoreAllocation allocation = allocateNearestStore(cartItems, req.latitude(), req.longitude(), false);
        int estimatedMinutes = calculateEtaMinutes(allocation.distanceKm());
        BigDecimal itemsTotal = calculateItemsTotal(cartItems);
        BigDecimal deliveryFee = calculateDeliveryFee(itemsTotal);
        boolean cartValueChanged = hasCartPriceChanges(cartItems);
        return new OrderPreviewResponse(
                allocation.store().getName(), roundDistance(allocation.distanceKm()), estimatedMinutes,
                Instant.now().plus(estimatedMinutes, ChronoUnit.MINUTES),
                itemsTotal, deliveryFee, itemsTotal.add(deliveryFee), cartValueChanged
        );
    }

    @Transactional
    public OrderResponse placeOrder(PlaceOrderRequest req) {
        validateServiceAreaDetails(req);
        User user = currentUserService.getCurrentUser();
        // Serializes checkout attempts for the same cart, preventing duplicate orders.
        List<CartItem> cartItems = cartItemRepository.lockCartForCheckout(user.getId());
        if (cartItems.isEmpty()) {
            throw new ApiException("Your cart is empty", HttpStatus.BAD_REQUEST);
        }

        BigDecimal itemsTotal = calculateItemsTotal(cartItems);
        BigDecimal deliveryFee = calculateDeliveryFee(itemsTotal);
        BigDecimal grandTotal = itemsTotal.add(deliveryFee);
        if (req.expectedGrandTotal() != null && grandTotal.compareTo(req.expectedGrandTotal()) != 0) {
            throw new ApiException("Your cart value changed again. Please review the updated total before ordering", HttpStatus.CONFLICT);
        }

        StoreAllocation allocation = allocateNearestStore(cartItems, req.latitude(), req.longitude(), true);
        DarkStore store = allocation.store();
        int estimatedMinutes = calculateEtaMinutes(allocation.distanceKm());
        Instant now = Instant.now();
        Instant estimatedDeliveryAt = now.plus(estimatedMinutes, ChronoUnit.MINUTES);
        Rider rider = riderRepository.findFirstByDarkStoreIdAndActiveTrueOrderByIdAsc(store.getId()).orElse(null);

        Order order = Order.builder()
                .user(user)
                .darkStore(store)
                .rider(rider)
                .addressLine(req.addressLine())
                .city(req.city())
                .pincode(req.pincode())
                .deliveryLat(req.latitude())
                .deliveryLng(req.longitude())
                .distanceKm(roundDistance(allocation.distanceKm()))
                .estimatedMinutes(estimatedMinutes)
                .estimatedDeliveryAt(estimatedDeliveryAt)
                .status(OrderStatus.PLACED)
                .itemsTotal(itemsTotal)
                .deliveryFee(deliveryFee)
                .grandTotal(grandTotal)
                .placedAt(now)
                .cancellableUntil(now.plus(1, ChronoUnit.MINUTES))
                .build();

        for (CartItem ci : cartItems) {
            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .product(ci.getProduct())
                    .productName(ci.getProduct().getName())
                    .price(ci.getProduct().getPrice())
                    .quantity(ci.getQuantity())
                    .build());
        }

        orderRepository.save(order);
        cartItemRepository.deleteByUserId(user.getId());

        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders() {
        User user = currentUserService.getCurrentUser();
        return orderRepository.findByUserIdOrderByPlacedAtDesc(user.getId()).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderForCurrentUser(Long id) {
        User user = currentUserService.getCurrentUser();
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ApiException("Order not found", HttpStatus.NOT_FOUND));
        boolean isOwner = order.getUser().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ApiException("You cannot view this order", HttpStatus.FORBIDDEN);
        }
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> allOrders() {
        return orderRepository.findAllByOrderByPlacedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus status) {
        Order order = orderRepository.lockById(id)
                .orElseThrow(() -> new ApiException("Order not found", HttpStatus.NOT_FOUND));

        validateTransition(order.getStatus(), status);
        if (status == OrderStatus.CANCELLED) {
            restoreInventory(order);
            order.setCancelledAt(Instant.now());
        }
        order.setStatus(status);
        if (status == OrderStatus.DELIVERED) {
            order.setDeliveredAt(Instant.now());
        }
        orderRepository.save(order);
        return toResponse(order);
    }

    @Transactional
    public OrderResponse cancelMyOrder(Long id) {
        User user = currentUserService.getCurrentUser();
        Order order = orderRepository.lockById(id)
                .orElseThrow(() -> new ApiException("Order not found", HttpStatus.NOT_FOUND));
        if (!order.getUser().getId().equals(user.getId())) {
            throw new ApiException("You cannot cancel this order", HttpStatus.FORBIDDEN);
        }
        Instant deadline = cancellationDeadline(order);
        if (Instant.now().isAfter(deadline)) {
            throw new ApiException("The 1-minute cancellation window has ended", HttpStatus.CONFLICT);
        }
        validateTransition(order.getStatus(), OrderStatus.CANCELLED);
        restoreInventory(order);
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelledAt(Instant.now());
        return toResponse(orderRepository.save(order));
    }

    private StoreAllocation allocateNearestStore(List<CartItem> cartItems, double lat, double lng, boolean reserve) {
        List<StoreAllocation> candidates = darkStoreRepository.findByActiveTrue().stream()
                .filter(store -> store.getLat() != null && store.getLng() != null)
                .map(store -> new StoreAllocation(store,
                        haversineKm(lat, lng, store.getLat(), store.getLng())))
                .filter(candidate -> candidate.distanceKm() <= maxRadiusKm)
                .sorted(Comparator.comparingDouble(StoreAllocation::distanceKm))
                .toList();

        if (candidates.isEmpty()) {
            throw new ApiException("Delivery is not available at this location yet", HttpStatus.UNPROCESSABLE_ENTITY);
        }

        List<Long> productIds = cartItems.stream()
                .map(ci -> ci.getProduct().getId()).distinct().sorted().toList();
        Map<Long, Integer> requested = cartItems.stream().collect(Collectors.toMap(
                ci -> ci.getProduct().getId(), CartItem::getQuantity, Integer::sum));

        for (StoreAllocation candidate : candidates) {
            List<Inventory> inventoryRows = reserve
                    ? inventoryRepository.lockForCheckout(candidate.store().getId(), productIds)
                    : inventoryRepository.findByDarkStoreId(candidate.store().getId()).stream()
                            .filter(inv -> productIds.contains(inv.getProduct().getId()))
                            .toList();
            Map<Long, Inventory> byProduct = inventoryRows.stream().collect(Collectors.toMap(
                    inv -> inv.getProduct().getId(), inv -> inv));
            boolean available = requested.entrySet().stream().allMatch(entry -> {
                Inventory inventory = byProduct.get(entry.getKey());
                return inventory != null && inventory.getQuantity() >= entry.getValue();
            });
            if (available) {
                if (reserve) {
                    requested.forEach((productId, quantity) -> {
                        Inventory inventory = byProduct.get(productId);
                        inventory.setQuantity(inventory.getQuantity() - quantity);
                    });
                    inventoryRepository.saveAll(inventoryRows);
                }
                return candidate;
            }
        }

        throw new ApiException(
                "Some items are out of stock at nearby stores. Please update your cart.",
                HttpStatus.CONFLICT);
    }

    private void restoreInventory(Order order) {
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new ApiException("This order is already cancelled", HttpStatus.CONFLICT);
        }
        List<Long> productIds = order.getItems().stream()
                .map(item -> item.getProduct().getId()).distinct().sorted().toList();
        List<Inventory> locked = inventoryRepository.lockForCheckout(order.getDarkStore().getId(), productIds);
        Map<Long, Inventory> byProduct = locked.stream().collect(Collectors.toMap(
                inv -> inv.getProduct().getId(), inv -> inv));
        for (OrderItem item : order.getItems()) {
            Inventory inventory = byProduct.get(item.getProduct().getId());
            if (inventory == null) {
                throw new ApiException("Inventory record missing; cancellation was not applied", HttpStatus.CONFLICT);
            }
            inventory.setQuantity(inventory.getQuantity() + item.getQuantity());
        }
        inventoryRepository.saveAll(locked);
    }

    private void validateTransition(OrderStatus current, OrderStatus next) {
        Map<OrderStatus, Set<OrderStatus>> allowed = new HashMap<>();
        allowed.put(OrderStatus.PLACED, Set.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED));
        allowed.put(OrderStatus.CONFIRMED, Set.of(OrderStatus.PACKED, OrderStatus.CANCELLED));
        allowed.put(OrderStatus.PACKED, Set.of(OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED));
        allowed.put(OrderStatus.OUT_FOR_DELIVERY, Set.of(OrderStatus.DELIVERED));
        allowed.put(OrderStatus.DELIVERED, Set.of());
        allowed.put(OrderStatus.CANCELLED, Set.of());
        if (!allowed.getOrDefault(current, new HashSet<>()).contains(next)) {
            throw new ApiException("Invalid order transition: " + current + " to " + next, HttpStatus.CONFLICT);
        }
    }

    private double haversineKm(double lat1, double lng1, double lat2, double lng2) {
        double earthRadiusKm = 6371.0088;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.pow(Math.sin(dLng / 2), 2);
        return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private double roundDistance(double distanceKm) {
        return Math.round(distanceKm * 100.0) / 100.0;
    }

    private int calculateEtaMinutes(double distanceKm) {
        return Math.max(10, baseEtaMinutes + (int) Math.ceil(distanceKm * minutesPerKm));
    }

    private void validateServiceAreaDetails(PlaceOrderRequest req) {
        String city = req.city().trim().toLowerCase();
        if (!city.equals("bengaluru") && !city.equals("bangalore")) {
            throw new ApiException("This demo currently delivers only in Bengaluru", HttpStatus.UNPROCESSABLE_ENTITY);
        }
        if (!req.pincode().startsWith("560")) {
            throw new ApiException("Enter a Bengaluru pincode beginning with 560", HttpStatus.UNPROCESSABLE_ENTITY);
        }
    }

    private BigDecimal calculateItemsTotal(List<CartItem> cartItems) {
        return cartItems.stream()
                .map(ci -> ci.getProduct().getPrice().multiply(BigDecimal.valueOf(ci.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateDeliveryFee(BigDecimal itemsTotal) {
        return itemsTotal.compareTo(freeAbove) >= 0 ? BigDecimal.ZERO : flatFee;
    }

    private boolean hasCartPriceChanges(List<CartItem> cartItems) {
        return cartItems.stream().anyMatch(item -> item.getPriceAtAddition() != null
                && item.getProduct().getPrice().compareTo(item.getPriceAtAddition()) != 0);
    }

    private Instant cancellationDeadline(Order order) {
        return order.getCancellableUntil() != null
                ? order.getCancellableUntil()
                : order.getPlacedAt().plus(1, ChronoUnit.MINUTES);
    }

    private boolean canCustomerCancel(Order order) {
        return Set.of(OrderStatus.PLACED, OrderStatus.CONFIRMED, OrderStatus.PACKED).contains(order.getStatus())
                && !Instant.now().isAfter(cancellationDeadline(order));
    }

    private OrderResponse toResponse(Order o) {
        List<OrderItemResponse> items = o.getItems().stream()
                .map(i -> new OrderItemResponse(
                        i.getProduct() != null ? i.getProduct().getId() : null,
                        i.getProductName(), i.getPrice(), i.getQuantity()))
                .toList();
        return new OrderResponse(
                o.getId(), o.getStatus(), o.getAddressLine(), o.getCity(), o.getPincode(),
                o.getDarkStore() != null ? o.getDarkStore().getName() : null,
                o.getRider() != null ? o.getRider().getName() : null,
                o.getRider() != null ? o.getRider().getPhone() : null,
                o.getRider() != null ? o.getRider().getVehicleNumber() : null,
                o.getDistanceKm(), o.getEstimatedMinutes(), o.getEstimatedDeliveryAt(),
                o.getItemsTotal(), o.getDeliveryFee(), o.getGrandTotal(),
                items, o.getPlacedAt(), cancellationDeadline(o), canCustomerCancel(o),
                o.getDeliveredAt(), o.getCancelledAt()
        );
    }

    private record StoreAllocation(DarkStore store, double distanceKm) {}
}
