package com.babycare;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

/** JSON names (n, c, p ...) match what the website's JavaScript already uses. */
@Entity
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @JsonProperty("n") public String name;
    @JsonProperty("c") public String category;
    @JsonProperty("t") public String tag;
    @JsonProperty("p") public double price;
    @JsonProperty("m") public double mrp;
    @JsonProperty("q") public int minQty = 6;
    @JsonProperty("s") public int stock = 0;
    @JsonProperty("e") public String emoji = "🧸";
    @JsonProperty("bg") public String color = "#dcebf5";
    public boolean hide;
    @Lob @JsonProperty("img") public String image;
}
