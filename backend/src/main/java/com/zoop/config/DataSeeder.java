package com.zoop.config;

import com.zoop.entity.*;
import com.zoop.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seeds a default admin user, a dark store, categories and a handful of products
 * so the app is usable immediately. Each record is checked independently,
 * making the seeder safe to rerun after a partial first boot.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final DarkStoreRepository darkStoreRepository;
    private final InventoryRepository inventoryRepository;
    private final RiderRepository riderRepository;
    private final CartItemRepository cartItemRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@zoop.app")) {
            userRepository.save(User.builder()
                    .name("Zoop Admin")
                    .email("admin@zoop.app")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(Role.ADMIN)
                    .build());
        }

        List<DarkStore> stores = List.of(
                seedStore("Zoop Koramangala Dark Store", "80 Feet Road, Koramangala, Bengaluru", 12.9352, 77.6245),
                seedStore("Zoop HSR Layout Dark Store", "27th Main Road, HSR Layout, Bengaluru", 12.9116, 77.6389),
                seedStore("Zoop Indiranagar Dark Store", "100 Feet Road, Indiranagar, Bengaluru", 12.9784, 77.6408)
        );

        seedRider("Arjun Kumar", "9876500001", "KA01AB1234", stores.get(0));
        seedRider("Neha Singh", "9876500002", "KA01CD5678", stores.get(1));
        seedRider("Rahul Das", "9876500003", "KA03EF9012", stores.get(2));

        List<CartItem> existingCartItems = cartItemRepository.findAll();
        existingCartItems.stream()
                .filter(item -> item.getPriceAtAddition() == null)
                .forEach(item -> item.setPriceAtAddition(item.getProduct().getPrice()));
        cartItemRepository.saveAll(existingCartItems);

        Category fruits = seedCategory("Fruits & Vegetables", 1);
        Category dairy = seedCategory("Dairy & Breakfast", 2);
        Category snacks = seedCategory("Snacks & Munchies", 3);
        Category bev = seedCategory("Cold Drinks & Juices", 4);

        List<Product> seedProducts = List.of(
                seedProduct("Fresh Bananas", "6 pcs", "49", "59", fruits),
                seedProduct("Alphonso Mango", "1 kg", "199", "249", fruits),
                seedProduct("Tomato", "500 g", "25", "30", fruits),
                seedProduct("Amul Toned Milk", "500 ml", "29", "29", dairy),
                seedProduct("Farm Eggs", "6 pcs", "54", "60", dairy),
                seedProduct("Brown Bread", "400 g", "45", "50", dairy),
                seedProduct("Lays Classic Salted", "52 g", "20", "20", snacks),
                seedProduct("Bourbon Biscuits", "150 g", "35", "40", snacks),
                seedProduct("Coca-Cola Can", "300 ml", "40", "45", bev),
                seedProduct("Real Fruit Juice - Mixed Fruit", "1 L", "110", "125", bev)
        );

        for (DarkStore store : stores) {
            for (Product p : seedProducts) {
                if (inventoryRepository.findByDarkStoreIdAndProductId(store.getId(), p.getId()).isEmpty()) {
                    inventoryRepository.save(Inventory.builder()
                            .darkStore(store)
                            .product(p)
                            .quantity(100)
                            .lowStockThreshold(15)
                            .build());
                }
            }
        }
    }

    private DarkStore seedStore(String name, String address, double lat, double lng) {
        return darkStoreRepository.findByNameIgnoreCase(name).orElseGet(() ->
                darkStoreRepository.save(DarkStore.builder()
                        .name(name).address(address).lat(lat).lng(lng).active(true).build()));
    }

    private Category seedCategory(String name, int sortOrder) {
        return categoryRepository.findByNameIgnoreCase(name).orElseGet(() ->
                categoryRepository.save(Category.builder().name(name).sortOrder(sortOrder).build()));
    }

    private Product seedProduct(String name, String unit, String price, String mrp, Category category) {
        return productRepository.findByNameIgnoreCase(name).orElseGet(() ->
                productRepository.save(Product.builder()
                        .name(name).unit(unit).price(new BigDecimal(price)).mrp(new BigDecimal(mrp))
                        .category(category).build()));
    }

    private Rider seedRider(String name, String phone, String vehicleNumber, DarkStore store) {
        return riderRepository.findByPhone(phone).orElseGet(() ->
                riderRepository.save(Rider.builder()
                        .name(name).phone(phone).vehicleNumber(vehicleNumber)
                        .darkStore(store).active(true).build()));
    }
}
