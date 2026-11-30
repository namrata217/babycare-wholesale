package com.babycare;

import jakarta.persistence.Embeddable;

@Embeddable
public class OrderLine {
    public Long pid;     // product id, used to restore stock on cancel
    public String n;     // product name at the time of order
    public int q;        // quantity
    public double price; // unit price after bulk discount
}
