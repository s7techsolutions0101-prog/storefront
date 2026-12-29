package com.dairyfarm.config;

import com.dairyfarm.entity.Product;
import com.dairyfarm.entity.ProductCategory;
import com.dairyfarm.entity.Role;
import com.dairyfarm.entity.RoleName;
import com.dairyfarm.entity.User;
import com.dairyfarm.repository.ProductCategoryRepository;
import com.dairyfarm.repository.ProductRepository;
import com.dairyfarm.repository.RoleRepository;
import com.dairyfarm.repository.UserRepository;
import java.math.BigDecimal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Runs at startup and fills an empty database: the two roles, the sample catalogue and, when
 * their email and password are set in the environment, a sample admin and customer.
 * Every step checks first, so restarting never duplicates anything.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final ProductCategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties properties;

    public DataSeeder(
            RoleRepository roleRepository,
            UserRepository userRepository,
            ProductCategoryRepository categoryRepository,
            ProductRepository productRepository,
            PasswordEncoder passwordEncoder,
            AppProperties properties) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Role admin = role(RoleName.ADMIN);
        Role customer = role(RoleName.CUSTOMER);

        AppProperties.Seed seed = properties.seed();
        if (seed != null) {
            account(seed.adminEmail(), seed.adminPassword(), "Farm Admin", admin, customer);
            account(seed.customerEmail(), seed.customerPassword(), "Sample Customer", customer);
        }

        if (categoryRepository.count() == 0) {
            seedCatalogue();
            log.info("Sample catalogue created");
        }
    }

    private Role role(RoleName name) {
        return roleRepository.findByName(name).orElseGet(() -> roleRepository.save(new Role(name)));
    }

    private void account(String email, String password, String fullName, Role... roles) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return;
        }
        String normalised = email.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalised)) {
            return;
        }
        User user = new User();
        user.setFullName(fullName);
        user.setEmail(normalised);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setPhone("");
        for (Role role : roles) {
            user.getRoles().add(role);
        }
        userRepository.save(user);
        log.info("Sample account created: {}", normalised);
    }

    private void seedCatalogue() {
        ProductCategory milk = category("Milk", "milk", 1);
        ProductCategory curd = category("Curd & Yogurt", "curd-yogurt", 2);
        ProductCategory butter = category("Butter & Cream", "butter-cream", 3);
        ProductCategory cheese = category("Cheese", "cheese", 4);
        ProductCategory drinks = category("Drinks & Desserts", "drinks-desserts", 5);

        product(milk, "Farm Fresh Cow Milk", "Whole milk from this morning's milking, chilled and delivered the same day.", "68", "1 litre", 120, true, true);
        product(milk, "A2 Desi Cow Milk", "Single-herd A2 milk from our native-breed cows, in a returnable glass bottle.", "110", "1 litre", 40, true, true);
        product(milk, "Toned Milk", "Lighter milk with the same farm freshness, for everyday use.", "32", "500 ml", 150, true, false);
        product(curd, "Fresh Dahi", "Thick, set curd made from whole milk with a mild, clean tang.", "55", "400 g", 60, true, true);
        product(curd, "Strawberry Yogurt Cups", "Creamy yogurt layered with real strawberry, in ready-to-eat cups.", "140", "Pack of 4 x 100 g", 35, true, false);
        product(butter, "White Butter", "Hand-churned unsalted butter with a fresh, creamy flavour.", "140", "200 g", 45, true, true);
        product(butter, "Fresh Cream", "Pourable fresh cream skimmed from the day's milk.", "85", "200 ml", 30, true, false);
        product(cheese, "Farmhouse Cheese", "Semi-hard cheese aged on the farm, with a nutty, rounded taste.", "320", "250 g", 20, true, true);
        product(cheese, "Blue-Veined Cheese", "Bold, creamy blue cheese made in very small batches.", "380", "150 g", 0, false, false);
        product(drinks, "Badam Milk", "Chilled milk blended with almonds and a touch of saffron.", "45", "200 ml", 80, true, true);
        product(drinks, "Fruit Milkshake", "Thick milkshake made with our milk and seasonal fruit.", "70", "300 ml", 50, true, false);
        product(drinks, "Strawberry Ice Cream", "Slow-churned ice cream made with fresh cream and real strawberries.", "190", "500 ml tub", 25, true, false);
    }

    private ProductCategory category(String name, String slug, int sortOrder) {
        ProductCategory category = new ProductCategory();
        category.setName(name);
        category.setSlug(slug);
        category.setSortOrder(sortOrder);
        return categoryRepository.save(category);
    }

    private void product(
            ProductCategory category, String name, String description, String price, String unit, int stock, boolean available, boolean featured) {
        Product product = new Product();
        product.setCategory(category);
        product.setName(name);
        product.setDescription(description);
        product.setDetails("");
        product.setPrice(new BigDecimal(price));
        product.setUnit(unit);
        product.setStockQuantity(stock);
        product.setAvailable(available);
        product.setFeatured(featured);
        productRepository.save(product);
    }
}
