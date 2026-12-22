# Receipt counter

Offline receipt counter: Spring Boot + SQLite on a Windows PC, React web app. **Setup stage: no counter features yet.** See `docs/PROGRESS.md`.

## Needs
Java 21 (JDK), Maven 3.9+, Node.js 22.12+. Internet is needed the first time to download libraries.

## One-click start (Windows)
Double-click `scripts/start.bat`, then open http://localhost:8080 once the window says the application has started.

## Development
    cd backend && mvn spring-boot:run     # API on 127.0.0.1:8080
    cd frontend && npm ci && npm run dev  # app on localhost:5173, proxies /api

## Checks
    cd backend && mvn -B verify
    cd frontend && npm ci && npm test && npm run build

## Starting a new chat on this project
Give the chat access to the repo and send:

> Read CLAUDE.md and follow it.
