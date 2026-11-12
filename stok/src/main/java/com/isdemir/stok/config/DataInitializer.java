package com.isdemir.stok.config;

import com.isdemir.stok.entity.Product;
import com.isdemir.stok.entity.Role;
import com.isdemir.stok.entity.User;
import com.isdemir.stok.repository.ProductRepository;
import com.isdemir.stok.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            ProductRepository productRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedProducts();
    }

    private void seedUsers() {
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User(
                    "admin",
                    passwordEncoder.encode("admin123"),
                    "admin@isdemir.com.tr",
                    Role.ADMIN
            );
            userRepository.save(admin);
            log.info("Varsayılan ADMIN hesabı oluşturuldu: admin / admin123");
        }

        if (!userRepository.existsByUsername("operator")) {
            User operator = new User(
                    "operator",
                    passwordEncoder.encode("operator123"),
                    "operator@isdemir.com.tr",
                    Role.USER
            );
            userRepository.save(operator);
            log.info("Varsayılan USER (Operatör) hesabı oluşturuldu: operator / operator123");
        }
    }

    private void seedProducts() {
        if (productRepository.count() > 0) {
            return;
        }

        List<Product> initialProducts = List.of(
                buildSlab("5220865 12010", "Slab #5220865-12010 (S235JR)", "CCM-2 sürekli döküm hattı, 220mm kalınlık, 1550mm genişlik", "Yassı Çelik Slab", "Erdemir Çelik Servis Merkezi", "26.40", "23500", 3, 2),
                buildSlab("5110357 11020", "Slab #5110357-11020 (S235JR)", "CCM-1 döküm hattı, sıcak haddeleme bekleyen yarı mamul slab", "Yassı Çelik Slab", "Erdemir Çelik Servis Merkezi", "24.80", "23500", 2, 1),
                buildSlab("5220869 1104028", "Slab #5220869-1104028 (S355J2)", "Yüksek mukavemetli yapı çeliği slabı, ultrasonik kontrol onaylı", "Yassı Çelik Slab", "Tosyalı Demir Çelik", "28.50", "25200", 4, 2),
                buildSlab("5332281 22030", "Slab #5332281-22030 (DD11)", "Derin çekme kalitesi slab, Hol-A istif alanı", "Yassı Çelik Slab", "Tosyalı Demir Çelik", "25.10", "24100", 1, 2),
                buildSlab("5110717 22010", "Slab #5110717-22010 (S275JR)", "Sıcak haddehane giriş istifi, YOLOv8 kamera doğrulamalı", "Yassı Çelik Slab", "MMK Metalurji", "27.20", "23900", 5, 2),
                buildSlab("5110711 22010", "Slab #5110711-22010 (P265GH)", "Basınçlı kap kalitesi çelik slab, kazan/boru üretimi", "Yassı Çelik Slab", "MMK Metalurji", "26.00", "26400", 2, 2),
                buildSlab("HRC-S235JR-01", "Sıcak Hadde Rulo Sac (HRC 3.0mm)", "1250mm genişlik, asitlenmiş ve yağlanmış sıcak rulo", "Sıcak Hadde Rulo", "Borçelik Sanayi", "22.40", "27800", 6, 3),
                buildSlab("HRC-S355MC-02", "Yüksek Akma Mukavemetli Rulo (HRC 4.5mm)", "Otomotiv şasi profili üretimine uygun mikro alaşımlı rulo", "Sıcak Hadde Rulo", "Borçelik Sanayi", "23.90", "29100", 1, 3),
                buildSlab("CRC-DC01-04", "Soğuk Hadde Rulo Sac (CRC 1.2mm)", "Beyaz eşya ve otomotiv dış yüzey kalitesi soğuk sac", "Soğuk Hadde Sac", "Erdemir Çelik Servis Merkezi", "18.60", "31500", 4, 2),
                buildSlab("PLT-S355J2-02", "Kalın Levha / Gemi Sacı (25mm)", "Tersane ve ağır çelik konstrüksiyon levhası, boy kesim", "Kalın Levha (Plate)", "Tosyalı Demir Çelik", "19.50", "28600", 0, 2)
        );

        productRepository.saveAll(initialProducts);
        log.info("Başlangıç İSDEMİR envanter verisi ({} kayıt) oluşturuldu.", initialProducts.size());
    }

    private Product buildSlab(
            String code,
            String name,
            String description,
            String category,
            String customer,
            String weightTonStr,
            String pricePerTonStr,
            int stockQuantity,
            int minimumStock
    ) {
        BigDecimal weight = new BigDecimal(weightTonStr);
        BigDecimal pricePerTon = new BigDecimal(pricePerTonStr);
        BigDecimal unitPrice = weight.multiply(pricePerTon);
        return Product.builder()
                .productCode(code)
                .name(name)
                .description(description)
                .category(category)
                .customerName(customer)
                .weightTon(weight)
                .pricePerTon(pricePerTon)
                .unitPrice(unitPrice)
                .stockQuantity(stockQuantity)
                .minimumStock(minimumStock)
                .build();
    }
}
