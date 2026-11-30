package com.babycare;

import jakarta.persistence.*;

/** One row (id = 1) holding the shop settings. */
@Entity
public class Settings {
    @Id public Long id = 1L;
    public String wa = "919000000000";
    public String coupon = "BABY5";
    public int cpct = 5;
    public int free = 5000;
    public int ship = 150;
}
