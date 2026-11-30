package com.babycare;

import java.security.MessageDigest;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class AuthController {
    /** Login tokens live in memory, so the seller logs in again after a server restart. */
    static final Set<String> TOKENS = ConcurrentHashMap.newKeySet();
    @Value("${admin.password}") private String password;

    @PostMapping("/api/admin/login")
    public Map<String, String> login(@RequestBody Map<String, String> body) {
        String given = String.valueOf(body.get("password"));
        if (!MessageDigest.isEqual(password.getBytes(), given.getBytes()))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong password");
        String token = UUID.randomUUID().toString();
        TOKENS.add(token);
        return Map.of("token", token);
    }
}
