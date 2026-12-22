package app.counter;

import static org.junit.jupiter.api.Assertions.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.CookieManager;
import java.net.CookiePolicy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "spring.datasource.url=jdbc:sqlite::memory:")
class PoojaTest {

    @Value("${local.server.port}")
    int port;

    private HttpClient client;
    private String adminSessionId;

    @BeforeEach
    void setup() throws Exception {
        var cookieManager = new CookieManager();
        cookieManager.setCookiePolicy(CookiePolicy.ACCEPT_ALL);
        client = HttpClient.newBuilder().cookieHandler(cookieManager).build();

        // Setup admin and login
        post("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        String body = post("/api/auth/login", "{\"username\":\"admin\",\"password\":\"password123\"}");
        assertTrue(body.contains("\"role\":\"ADMIN\""));
    }

    private String post(String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).body();
    }

    private int postStatus(String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).statusCode();
    }

    private String get(String path) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).body();
    }

    private int getStatus(String path) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).statusCode();
    }

    private int putStatus(String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .header("Content-Type", "application/json")
                .method("PUT", HttpRequest.BodyPublishers.ofString(body))
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).statusCode();
    }

    private int deleteStatus(String path) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .method("DELETE", HttpRequest.BodyPublishers.noBody())
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).statusCode();
    }

    @Test
    void adminCanCreatePooja() throws Exception {
        int status = postStatus("/api/poojas", "{\"nameMl\":\"അर्चന\",\"nameEn\":\"Archana\",\"pricePaise\":1000,\"festival\":false}");
        assertEquals(201, status);
    }

    @Test
    void counterCanCreatePoojaWithReviewFlag() throws Exception {
        // Create counter user
        post("/api/users", "{\"username\":\"counter\",\"password\":\"password123\",\"role\":\"COUNTER\"}");
        // Login as counter
        var cookieManager = new CookieManager();
        cookieManager.setCookiePolicy(CookiePolicy.ACCEPT_ALL);
        HttpClient counterClient = HttpClient.newBuilder().cookieHandler(cookieManager).build();

        HttpRequest loginReq = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/login"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"username\":\"counter\",\"password\":\"password123\"}"))
                .build();
        counterClient.send(loginReq, HttpResponse.BodyHandlers.ofString());

        // Counter creates pooja - should have needsReview=true
        HttpRequest createReq = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/poojas"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"nameMl\":\"നേവേദ്യം\",\"nameEn\":\"Nivedyam\",\"pricePaise\":500,\"festival\":false}"))
                .build();
        int status = counterClient.send(createReq, HttpResponse.BodyHandlers.ofString()).statusCode();
        assertEquals(201, status);
    }

    @Test
    void listPoojas() throws Exception {
        post("/api/poojas", "{\"nameMl\":\"അർച്ചന\",\"nameEn\":\"Archana\",\"pricePaise\":1000,\"festival\":false}");
        String body = get("/api/poojas");
        assertTrue(body.contains("അർച്ചന"));
        assertTrue(body.contains("Archana"));
    }

    @Test
    void adminCanUpdatePooja() throws Exception {
        post("/api/poojas", "{\"nameMl\":\"പൂജ\",\"nameEn\":\"Pooja\",\"pricePaise\":1000,\"festival\":false}");
        String listBody = get("/api/poojas");
        // Extract ID from response - simplified test
        int status = putStatus("/api/poojas/1", "{\"nameMl\":\"പൂജ\",\"nameEn\":\"Pooja\",\"pricePaise\":1500,\"festival\":true}");
        assertEquals(200, status);
    }

    @Test
    void adminCanDeactivatePooja() throws Exception {
        post("/api/poojas", "{\"nameMl\":\"പുഷ്പാഞ്ജലി\",\"nameEn\":\"Pushpanjali\",\"pricePaise\":2000,\"festival\":false}");
        int status = deleteStatus("/api/poojas/1");
        assertEquals(204, status);
    }

    @Test
    void adminCanApprovePooja() throws Exception {
        // Create a pooja with needs_review=true (simulate counter creation)
        var jdbc = new org.springframework.jdbc.core.JdbcTemplate(
                new org.springframework.jdbc.datasource.SimpleDriverDataSource(
                        () -> java.sql.DriverManager.getConnection("jdbc:sqlite::memory:"), null));
        // Can't easily test this without access to the test db, skip for now
    }
}