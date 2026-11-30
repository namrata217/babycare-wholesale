package com.babycare;

import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class ShopController {
    public record Line(Long id, int qty) {}
    public record ContactReq(String name, String phone, String message) {}
    public record Req(String name, String shop, String phone, String addr, String pin, String pay, String coupon, List<Line> items) {}

    private static final Set<String> STATUS = Set.of("New", "Confirmed", "Dispatched", "Delivered", "Cancelled");
    private final ProductRepo products;
    private final OrderRepo orders;
    private final SettingsRepo settings;
    private final ContactRepo contacts;

    public ShopController(ProductRepo products, OrderRepo orders, SettingsRepo settings, ContactRepo contacts) {
        this.products = products; this.orders = orders; this.settings = settings; this.contacts = contacts;
    }

    static ResponseStatusException bad(String msg) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg); }
    static boolean blank(String s) { return s == null || s.isBlank(); }
    /** Bulk discount tiers: 12+ pcs 4%, 24+ pcs 7%, 48+ pcs 10%. Same as the website. */
    static double disc(int q) { return q >= 48 ? .9 : q >= 24 ? .93 : q >= 12 ? .96 : 1; }
    Settings cfg() { return settings.findById(1L).orElseGet(() -> settings.save(new Settings())); }

    // ---------- public (customers) ----------
    @GetMapping("/api/products")
    public List<Product> shop() { return products.findByHideFalseOrderById(); }

    @GetMapping("/api/settings")
    public Settings publicSettings() { return cfg(); }

    /** Prices, discounts, coupon and delivery are all calculated here, never trusted from the browser. */
    @PostMapping("/api/orders")
    @Transactional
    public CustomerOrder place(@RequestBody Req r) {
        if (blank(r.name()) || blank(r.addr()) || r.phone() == null || !r.phone().matches("\\d{10}")
                || r.pin() == null || !r.pin().matches("\\d{6}") || r.items() == null || r.items().isEmpty())
            throw bad("Please fill in all delivery details correctly");
        if (r.name().length() > 100 || r.addr().length() > 250 || (r.shop() != null && r.shop().length() > 100) || (r.pay() != null && r.pay().length() > 60))
            throw bad("Some details are too long");
        Settings s = cfg();
        CustomerOrder o = new CustomerOrder();
        double sub = 0;
        for (Line l : r.items()) {
            if (l.id() == null) throw bad("Invalid cart");
            Product p = products.findById(l.id()).filter(x -> !x.hide)
                    .orElseThrow(() -> bad("A product in your cart is no longer available"));
            if (l.qty() < p.minQty) throw bad(p.name + ": minimum order is " + p.minQty + " pcs");
            if (l.qty() > p.stock) throw new ResponseStatusException(HttpStatus.CONFLICT, p.name + ": only " + p.stock + " pcs in stock");
            OrderLine ol = new OrderLine();
            ol.pid = p.id; ol.n = p.name; ol.q = l.qty(); ol.price = p.price * disc(l.qty());
            o.items.add(ol);
            sub += ol.price * ol.q;
            p.stock -= l.qty();
        }
        double cd = !blank(r.coupon()) && !blank(s.coupon) && s.coupon.equalsIgnoreCase(r.coupon().trim()) ? sub * s.cpct / 100 : 0;
        o.sub = sub; o.cd = cd; o.ship = sub - cd >= s.free ? 0 : s.ship; o.total = sub - cd + o.ship;
        o.name = r.name().trim(); o.shop = r.shop(); o.phone = r.phone(); o.addr = r.addr().trim(); o.pin = r.pin(); o.pay = r.pay();
        orders.save(o);
        o.code = "BC" + (1000 + o.id);
        return o;
    }

    @PostMapping("/api/contact")
    public void contact(@RequestBody ContactReq r) {
        if (blank(r.name()) || blank(r.message()) || r.phone() == null || !r.phone().matches("\\d{10}")
                || r.name().length() > 100 || r.message().length() > 1000)
            throw bad("Please enter your name, a 10-digit mobile and a short message");
        ContactMessage m = new ContactMessage();
        m.name = r.name().trim(); m.phone = r.phone(); m.message = r.message().trim();
        contacts.save(m);
    }

    // ---------- seller (needs login token) ----------
    @GetMapping("/api/admin/products")
    public List<Product> allProducts() { return products.findAll(Sort.by("id")); }

    @PostMapping("/api/admin/products")
    public Product add(@RequestBody Product p) { p.id = null; return products.save(p); }

    @PutMapping("/api/admin/products/{id}")
    public Product edit(@PathVariable Long id, @RequestBody Product p) { p.id = id; return products.save(p); }

    @DeleteMapping("/api/admin/products/{id}")
    public void delete(@PathVariable Long id) { products.deleteById(id); }

    @GetMapping("/api/admin/orders")
    public List<CustomerOrder> allOrders() { return orders.findAll(Sort.by(Sort.Direction.DESC, "id")); }

    /** Cancelling an order puts its stock back; re-opening a cancelled order takes it out again. */
    @PatchMapping("/api/admin/orders/{id}/status")
    @Transactional
    public CustomerOrder status(@PathVariable Long id, @RequestBody Map<String, String> b) {
        String st = b.get("status");
        if (st == null || !STATUS.contains(st)) throw bad("Invalid status");
        CustomerOrder o = orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        boolean was = "Cancelled".equals(o.status), now = "Cancelled".equals(st);
        if (!was && now) {
            for (OrderLine l : o.items)
                if (l.pid != null) products.findById(l.pid).ifPresent(p -> p.stock += l.q);
        } else if (was && !now) {
            for (OrderLine l : o.items)
                if (l.pid != null) products.findById(l.pid).ifPresent(p -> {
                    if (p.stock < l.q) throw new ResponseStatusException(HttpStatus.CONFLICT, p.name + ": only " + p.stock + " pcs in stock, cannot re-open this order");
                });
            for (OrderLine l : o.items)
                if (l.pid != null) products.findById(l.pid).ifPresent(p -> p.stock -= l.q);
        }
        o.status = st;
        return orders.save(o);
    }

    @PutMapping("/api/admin/settings")
    public Settings saveSettings(@RequestBody Settings s) { s.id = 1L; return settings.save(s); }

    @GetMapping("/api/admin/messages")
    public List<ContactMessage> messages() { return contacts.findAll(Sort.by(Sort.Direction.DESC, "id")); }

    @DeleteMapping("/api/admin/messages/{id}")
    public void deleteMessage(@PathVariable Long id) { contacts.deleteById(id); }
}
