package com.babycare;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class ContactMessage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String name, phone;
    @Column(length = 1000) public String message;
    @Column(name = "sent_at") public Instant date = Instant.now();
}
