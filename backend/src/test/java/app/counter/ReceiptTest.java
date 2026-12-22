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
class ReceiptTest {

    @Value("${local.server.port}")
    int port;

    private HttpClient client;

    @BeforeEach
    void setup() throws Exception {
        var cookieManager = new CookieManager();
        cookieManager.setCookiePolicy(CookiePolicy.ACCEPT_ALL);
        client = HttpClient.newBuilder().cookieHandler(cookieManager).build();

        // Setup admin and login
        post("/api/setup", "{\"username\":\"admin\",\"password\":\"password123\"}");
        post("/api/auth/login", "{\"username\":\"admin\",\"password\":\"password123\"}");

        // Create a pooja
        post("/api/poojas", "{\"nameMl\":\"അർച്ചന\",\"nameEn\":\"Archana\",\"pricePaise\":1000,\"festival\":false}");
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

    @Test
    void createPoojaReceipt() throws Exception {
        String body = post("/api/receipts", """
            {
                "clientRequestId": "req-1",
                "type": "POOJA",
                "payment": "CASH",
                "phone": "9876543210",
                "items": [
                    {"poojaId": 1, "devoteeName": "രാമൻ", "nakshathra": 1, "poojaDate": "2026-12-22"}
                ]
            }
            """);
        assertTrue(body.contains("\"type\":\"POOJA\""));
        assertTrue(body.contains("\"number\":1"));
        assertTrue(body.contains("\"totalPaise\":1000"));
    }

    @Test
    void createDonationReceipt() throws Exception {
        String body = post("/api/receipts", """
            {
                "clientRequestId": "req-2",
                "type": "DONATION",
                "payment": "UPI",
                "phone": "9876543210",
                "items": [
                    {"poojaId": null, "devoteeName": "രാഹുൽ", "nakshathra": 5, "poojaDate": "2026-12-22", "amountPaise": 5000}
                ]
            }
            """);
        assertTrue(body.contains("\"type\":\"DONATION\""));
        assertTrue(body.contains("\"totalPaise\":5000"));
    }

    @Test
    void idempotentCreate() throws Exception {
        post("/api/receipts", """
            {
                "clientRequestId": "req-3",
                "type": "POOJA",
                "payment": "CASH",
                "items": [{"poojaId": 1, "devoteeName": "Test", "nakshathra": 1, "poojaDate": "2026-12-22"}]
            }
            """);
        int status = postStatus("/api/receipts", """
            {
                "clientRequestId": "req-3",
                "type": "POOJA",
                "payment": "CASH",
                "items": [{"poojaId": 1, "devoteeName": "Test", "nakshathra": 1, "poojaDate": "2026-12-22"}]
            }
            """);
        assertEquals(200, status); // Should return existing receipt, not create new
    }

    @Test
    void multipleItemsPerReceipt() throws Exception {
        String body = post("/api/receipts", """
            {
                "clientRequestId": "req-4",
                "type": "POOJA",
                "payment": "CASH",
                "items": [
                    {"poojaId": 1, "devoteeName": "രാമൻ", "nakshathra": 1, "poojaDate": "2026-12-22"},
                    {"poojaId": 1, "devoteeName": "സീത", "nakshathra": 2, "poojaDate": "2026-12-22"}
                ]
            }
            """);
        assertTrue(body.contains("\"totalPaise\":2000"));
    }

    @Test
    void cancelReceipt() throws Exception {
        String createBody = post("/api/receipts", """
            {
                "clientRequestId": "req-5",
                "type": "POOJA",
                "payment": "CASH",
                "items": [{"poojaId": 1, "devoteeName": "Test", "nakshathra": 1, "poojaDate": "2026-12-22"}]
            }
            """);
        // Extract ID from response - simplified
        int cancelStatus = postStatus("/api/receipts/1/cancel", "{\"reason\":\"Wrong date\"}");
        assertEquals(200, cancelStatus);
    }

    @Test
    void searchReceipts() throws Exception {
        post("/api/receipts", """
            {
                "clientRequestId": "req-6",
                "type": "POOJA",
                "payment": "CASH",
                "items": [{"poojaId": 1, "devoteeName": "രാമൻ", "nakshathra": 1, "poojaDate": "2026-12-22"}]
            }
            """);
        String body = get("/api/receipts");
        assertTrue(body.contains("രാമൻ"));
    }
}