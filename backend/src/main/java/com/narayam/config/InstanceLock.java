package com.narayam.config;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.channels.OverlappingFileLockException;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

/** Allows one running copy per data folder. The OS frees the lock when the process ends. */
public final class InstanceLock {

    private static FileChannel channel;
    private static FileLock lock;

    private InstanceLock() {}

    public static synchronized boolean acquire(Path dataDir) {
        try {
            FileChannel candidate = FileChannel.open(dataDir.resolve("narayam.lock"),
                    StandardOpenOption.CREATE, StandardOpenOption.WRITE);
            FileLock acquired;
            try {
                acquired = candidate.tryLock();
            } catch (OverlappingFileLockException e) {
                acquired = null;
            }
            if (acquired == null) {
                candidate.close();
                return false;
            }
            channel = candidate;
            lock = acquired;
            return true;
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot lock data folder " + dataDir, e);
        }
    }
}
