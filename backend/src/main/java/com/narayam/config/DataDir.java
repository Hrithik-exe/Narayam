package com.narayam.config;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;

/** Folder for the database, lock and logs. Never inside Program Files. */
public final class DataDir {

    static final String PROPERTY = "narayam.data-dir";

    private DataDir() {}

    /** Order: system property, NARAYAM_DATA_DIR, %LOCALAPPDATA%\\Narayam, ~/.narayam. */
    public static Path prepare() {
        Path dir = resolve().toAbsolutePath().normalize();
        String programFiles = System.getenv("ProgramFiles");
        if (programFiles != null && dir.toString().toLowerCase().startsWith(programFiles.toLowerCase())) {
            throw new IllegalStateException("Data folder must not be inside Program Files: " + dir);
        }
        try {
            Files.createDirectories(dir);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot create data folder " + dir, e);
        }
        // Read by logback-spring.xml
        System.setProperty(PROPERTY, dir.toString());
        return dir;
    }

    private static Path resolve() {
        String value = System.getProperty(PROPERTY);
        if (isBlank(value)) {
            value = System.getenv("NARAYAM_DATA_DIR");
        }
        if (!isBlank(value)) {
            return Path.of(value);
        }
        String localAppData = System.getenv("LOCALAPPDATA");
        return isBlank(localAppData)
                ? Path.of(System.getProperty("user.home"), ".narayam")
                : Path.of(localAppData, "Narayam");
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
