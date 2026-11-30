# Babycare Wholesale Narayangaon (Spring Boot)

## Run on your computer
Needs Java 17+ and Maven.
`mvn spring-boot:run`, then open http://localhost:8080 (shop) and http://localhost:8080/admin.html (seller, password `admin123`).

## Settings (environment variables)
| Name | Purpose | Default |
|---|---|---|
| ADMIN_PASSWORD | seller panel password | admin123 (change it!) |
| DB_URL, DB_USER, DB_PASSWORD | database, e.g. `jdbc:mysql://host:3306/babycare` | H2 file in ./data |
| PORT | web port | 8080 |

## Publish it (pick one)
**A. Small Linux server (VPS) with HTTPS**
1. Install Java 17, build with `mvn -DskipTests package`, copy `target/babycare-1.0.0.jar` to the server.
2. Run: `ADMIN_PASSWORD=yourpassword java -jar babycare-1.0.0.jar` (use a systemd service so it restarts). The H2 database is saved in `data/` next to the jar, so back that folder up.
3. Put Caddy or Nginx in front for HTTPS and point your domain to the server. Caddy example: `yourdomain.com { reverse_proxy localhost:8080 }`

**B. Docker on Render, Railway or similar**
1. Push this folder to GitHub and create a new web service from the repository (it detects the `Dockerfile`).
2. Set `ADMIN_PASSWORD`, and use a MySQL/PostgreSQL database service for `DB_URL`, `DB_USER`, `DB_PASSWORD`. Do not use the default H2 file on these platforms, because their disks are wiped on each deploy unless you attach a paid persistent disk.
3. The platform gives you an HTTPS address automatically.

After going live, update the WhatsApp number in the seller panel Settings and the phone and address text in `static/index.html`.
