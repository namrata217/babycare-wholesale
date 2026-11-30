package com.babycare;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.core.io.ClassPathResource;

@SpringBootApplication
public class BabycareApplication {
    public static void main(String[] args) { SpringApplication.run(BabycareApplication.class, args); }

    /** On the very first start, fill the database with sample products. */
    @Bean
    CommandLineRunner seed(ProductRepo repo, ObjectMapper om) {
        return args -> {
            if (repo.count() == 0) {
                try (var in = new ClassPathResource("seed-products.json").getInputStream()) {
                    repo.saveAll(om.readValue(in, new TypeReference<List<Product>>() {}));
                }
            }
        };
    }
}
