package com.narayam;

import com.narayam.config.DataDir;
import com.narayam.config.InstanceLock;
import java.nio.file.Path;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class NarayamApplication {

    public static void main(String[] args) {
        Path dataDir = DataDir.prepare();
        // Held until the process exits
        if (!InstanceLock.acquire(dataDir)) {
            System.err.println("Narayam is already running. Data folder: " + dataDir);
            System.exit(1);
        }
        SpringApplication.run(NarayamApplication.class, args);
    }
}
