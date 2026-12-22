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
        properties = "spring.datasource.url=jdbc:sqlite:file::memory:?cache=shared")
class AuthTest {

    @Value("${local.server.port}")
    int port;

    private HttpClient client;

    @BeforeEach
    void setup() {
        var cookieManager = new CookieManager();
        cookieManager.setCookiePolicy(CookiePolicy.ACCEPT_ALL);
        client = HttpClient.newBuilder().cookieHandler(cookieManager).build();
    }

    private String post(String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        return response.body();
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

    @Test
    void setupNeededInitially() throws Exception {
        String body = get("/api/setup");
        assertTrue(body.contains("\"needed\":true"));
    }

    @Test
    void setupCreatesAdmin() throws Exception {
        int status = postStatus("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        assertEquals(201, status);

        String body = get("/api/setup");
        assertTrue(body.contains("\"needed\":false"));
    }

    @Test
    void setupFailsWhenAlreadyDone() throws Exception {
        post("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        int status = postStatus("/api/setup", "{\"username\":\"admin2\",\"password\":\"password123\"}");
        assertEquals(409, status);
    }

    @Test
    void loginWorksAfterSetup() throws Exception {
        post("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        String body = post("/api/auth/login", "{\"username\":\"admin\",\"password\":\"password123\"}");
        assertTrue(body.contains("\"username\":\"admin\""));
        assertTrue(body.contains("\"role\":\"ADMIN\""));
    }

    @Test
    void loginFailsWithWrongPassword() throws Exception {
        post("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        int status = postStatus("/api/auth/login", "{\"username\":\"admin\",\"password\":\"wrong\"}");
        assertEquals(401, status);
    }

    @Test
    void meReturnsUserInfo() throws Exception {
        post("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        post("/api/auth/login", "{\"username\":\"admin\",\"password\":\"password123\"}");
        String body = get("/api/auth/me");
        assertTrue(body.contains("\"username\":\"admin\""));
        assertTrue(body.contains("\"role\":\"ADMIN\""));
        assertTrue(body.contains("\"lockMinutes\":"));
    }

    @Test
    void logoutClearsSession() throws Exception {
        post("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        post("/api/auth/login", "{\"username\":\"admin\",\"password\":\"password123\"}");
        int status = postStatus("/api/auth/logout", "{}");
        assertEquals(204, status);
        // After logout, /auth/me should fail
        int meStatus = getStatus("/api/auth/me");
        assertEquals(401, meStatus);
    }
}