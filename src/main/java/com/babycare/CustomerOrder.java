package com.babycare;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customer_orders")
public class CustomerOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String code;
    @Column(name = "placed_at") public Instant date = Instant.now();
    public String name, shop, phone, addr, pin, pay;
    public String status = "New";
    public double sub, cd, ship, total;
    @ElementCollection(fetch = FetchType.EAGER) public List<OrderLine> items = new ArrayList<>();
}
