package com.farmlink.backend.service;

import com.farmlink.backend.dto.OrderCreateRequest;
import com.farmlink.backend.dto.OrderItemRequest;
import com.farmlink.backend.dto.OrderResponse;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.BuyerType;
import com.farmlink.backend.entity.FarmerProfile;
import com.farmlink.backend.entity.Order;
import com.farmlink.backend.entity.OrderItem;
import com.farmlink.backend.entity.OrderStatus;
import com.farmlink.backend.entity.Product;
import com.farmlink.backend.entity.Role;
import com.farmlink.backend.entity.User;
import com.farmlink.backend.exception.ResourceNotFoundException;
import com.farmlink.backend.repository.FarmerProfileRepository;
import com.farmlink.backend.repository.OrderRepository;
import com.farmlink.backend.repository.ProductRepository;
import com.farmlink.backend.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles transactional marketplace order placement, stock deduction/restoration,
 * order lifecycle updates, and farmer/buyer notifications.
 */
@Service
public class OrderService {

    private static final BigDecimal LOW_STOCK_THRESHOLD = new BigDecimal("10");

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final NotificationService notificationService;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            FarmerProfileRepository farmerProfileRepository,
            NotificationService notificationService) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public OrderResponse placeOrder(Long buyerUserId, OrderCreateRequest request) {
        User buyer = userRepository.findById(buyerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Buyer user not found"));

        if (buyer.getRole() != Role.CONSUMER && buyer.getRole() != Role.RETAILER) {
            throw new AccessDeniedException("Only Consumers or Retailers can place marketplace orders.");
        }

        Order order = new Order();
        order.setBuyer(buyer);
        order.setBuyerType(buyer.getRole() == Role.RETAILER ? BuyerType.RETAILER : BuyerType.CONSUMER);
        order.setDeliveryAddress(request.deliveryAddress().trim());
        order.setDeliveryDistrict(request.deliveryDistrict().trim());
        order.setNotes(request.notes() != null && !request.notes().trim().isEmpty()
                ? request.notes().trim()
                : null);
        order.setOrderStatus(OrderStatus.PENDING);

        BigDecimal totalAmount = BigDecimal.ZERO;
        Set<User> farmersToNotify = new LinkedHashSet<>();

        for (OrderItemRequest reqItem : request.items()) {
            Product product = productRepository.findDetailedById(reqItem.productId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Product not found with id: " + reqItem.productId()));

            if (product.getAvailabilityStatus() != AvailabilityStatus.AVAILABLE
                    && product.getAvailabilityStatus() != AvailabilityStatus.LOW_STOCK) {
                throw new IllegalArgumentException(
                        product.getNameEn() + " is currently not available for ordering.");
            }

            if (product.getQuantity().compareTo(reqItem.quantity()) < 0) {
                throw new IllegalArgumentException(
                        String.format("Only %s %s of %s available in stock.",
                                product.getQuantity().stripTrailingZeros().toPlainString(),
                                product.getUnit(),
                                product.getNameEn()));
            }

            BigDecimal remaining = product.getQuantity().subtract(reqItem.quantity());
            product.setQuantity(remaining);
            if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
                product.setAvailabilityStatus(AvailabilityStatus.SOLD_OUT);
            } else if (remaining.compareTo(LOW_STOCK_THRESHOLD) <= 0) {
                product.setAvailabilityStatus(AvailabilityStatus.LOW_STOCK);
            }
            productRepository.save(product);

            BigDecimal unitPrice = product.getExpectedPricePerUnit();
            BigDecimal subtotal = unitPrice.multiply(reqItem.quantity())
                    .setScale(2, RoundingMode.HALF_UP);
            totalAmount = totalAmount.add(subtotal);

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setFarmer(product.getFarmer());
            item.setQuantity(reqItem.quantity());
            item.setUnitPrice(unitPrice);
            item.setSubtotal(subtotal);
            order.addItem(item);

            farmersToNotify.add(product.getFarmer().getUser());
        }

        order.setTotalAmount(totalAmount.setScale(2, RoundingMode.HALF_UP));
        Order savedOrder = orderRepository.save(order);

        for (User farmerUser : farmersToNotify) {
            notificationService.createNotification(
                    farmerUser,
                    "New Direct Order #" + savedOrder.getId(),
                    String.format("%s (%s) placed an order for ₹%s delivering to %s.",
                            buyer.getFullName(),
                            savedOrder.getBuyerType(),
                            savedOrder.getTotalAmount().toPlainString(),
                            savedOrder.getDeliveryDistrict()),
                    "ORDER_PLACED");
        }

        notificationService.createNotification(
                buyer,
                "Order #" + savedOrder.getId() + " Placed",
                String.format("Your order totaling ₹%s has been sent to the farmer(s).",
                        savedOrder.getTotalAmount().toPlainString()),
                "ORDER_PLACED");

        Order reloaded = orderRepository.findDetailedById(savedOrder.getId()).orElse(savedOrder);
        return OrderResponse.fromEntity(reloaded);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listMyBuyerOrders(Long buyerUserId) {
        return orderRepository.findDetailedByBuyerId(buyerUserId)
                .stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listFarmerOrders(Long farmerUserId) {
        FarmerProfile farmer = farmerProfileRepository.findByUserId(farmerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer profile not found"));
        return orderRepository.findDetailedByFarmerProfileId(farmer.getId())
                .stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listAllOrders() {
        return orderRepository.findAllDetailed()
                .stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    @Transactional
    public OrderResponse updateOrderStatus(
            Long actorUserId, Role actorRole, Long orderId, OrderStatus nextStatus) {
        Order order = orderRepository.findDetailedById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (order.getOrderStatus() == OrderStatus.CANCELLED || order.getOrderStatus() == OrderStatus.DELIVERED) {
            throw new IllegalArgumentException(
                    "Order #" + orderId + " is already " + order.getOrderStatus() + " and cannot be changed.");
        }

        if (actorRole == Role.CONSUMER || actorRole == Role.RETAILER) {
            if (!order.getBuyer().getId().equals(actorUserId)) {
                throw new AccessDeniedException("You can only modify your own orders.");
            }
            if (nextStatus != OrderStatus.CANCELLED || order.getOrderStatus() != OrderStatus.PENDING) {
                throw new AccessDeniedException("Buyers can only cancel orders while PENDING.");
            }
        } else if (actorRole == Role.FARMER) {
            FarmerProfile farmer = farmerProfileRepository.findByUserId(actorUserId)
                    .orElseThrow(() -> new ResourceNotFoundException("Farmer profile not found"));
            boolean ownsAnyItem = order.getItems().stream()
                    .anyMatch(item -> item.getFarmer().getId().equals(farmer.getId()));
            if (!ownsAnyItem) {
                throw new AccessDeniedException("You can only update orders for your own farm products.");
            }
        } else if (actorRole != Role.ADMIN) {
            throw new AccessDeniedException("Your role cannot update order statuses.");
        }

        if (nextStatus == OrderStatus.CANCELLED) {
            restoreInventory(order);
        }

        order.setOrderStatus(nextStatus);
        Order saved = orderRepository.save(order);

        notificationService.createNotification(
                order.getBuyer(),
                "Order #" + order.getId() + " " + nextStatus.name(),
                "Your FarmLink order status is now " + nextStatus.name() + ".",
                "ORDER_STATUS");

        return OrderResponse.fromEntity(saved);
    }

    private void restoreInventory(Order order) {
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            BigDecimal restored = product.getQuantity().add(item.getQuantity());
            product.setQuantity(restored);
            if (product.getAvailabilityStatus() == AvailabilityStatus.SOLD_OUT
                    || product.getAvailabilityStatus() == AvailabilityStatus.LOW_STOCK) {
                product.setAvailabilityStatus(
                        restored.compareTo(LOW_STOCK_THRESHOLD) <= 0
                                ? AvailabilityStatus.LOW_STOCK
                                : AvailabilityStatus.AVAILABLE);
            }
            productRepository.save(product);
        }
    }
}
