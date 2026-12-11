# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Server-rendered note-taking web app: Spring Boot 2.1.1, Spring MVC + Thymeleaf, Spring Security, Spring Data JPA, in-memory H2. Accounts are activated by e-mail; password reset and e-mail change also go through mailed links.

## Commands

```bash
./gradlew bootRun -q                 # run on :8080
./gradlew build -q                   # compile, test, package
./gradlew test -q                    # all tests
./gradlew test -q --tests 'pl.olpinski.stickynotes.StickyNotesApplicationTests.contextLoads'
```

- The Gradle wrapper is 4.10.2, so it needs JDK 8–11 (source level 1.8). Newer JDKs fail.
- No linter is configured. Tests are JUnit 4, and the only one is a context-load smoke test.

## Mail configuration

`application.properties` holds only a commented-out SMTP template. Real settings (and HTTPS) live in the git-ignored `src/main/resources/application.yml` and `keystore.p12`.

Without `spring.mail.host`, Spring Boot creates no `JavaMailSender`, so `MailServiceImpl` cannot be wired and startup (including `contextLoads`) fails. For local work without SMTP, set `SPRING_MAIL_HOST=localhost`. Actions that send mail will still fail unless a server is listening; registration sends before it saves the user.

## Dev data

`data.sql` seeds the user `Mike` / `qwerty` with several notes. The H2 console is at `/h2-console` (JDBC URL `jdbc:h2:mem:testdb`). All data is lost on restart.

## Architecture

Code is under `pl.olpinski.stickynotes`. The flow is `web.controller` → `service` (interface, with `service.impl`) → `data.repository`. Hand-written classes in `data.converter` map entities to and from DTOs.

**Authentication** is custom. `DatabaseAuthenticationProvider` checks the password and `UserStatus` (`NEW` / `ACTIVATED` / `DISABLED`), and `WebSecurityConfig.redirectFailure` turns each failure into session attributes that `login.html` displays. There is no `UserDetailsService` and no authorities.

**The principal is the user's `Long` id**; cast `authentication.getPrincipal()` to `Long`. The login is stored in `authentication.getDetails()` for display (the navbar), so `authentication.getName()` on an authenticated user returns the id as text.

**Authorization** for notes is a manual `HasAccess(noteId, userId)` call in each `NoteController` handler, so new note endpoints must call it themselves. The edit form posts `userId` as a hidden field, and it is trusted when saving.

**Mailed links** all rely on the single `User.token` field, which is regenerated on registration, activation, reset request, password change and mail change, so a newer flow invalidates older links. A pending new address is held in `User.tempMail`. The links are hard-coded to `http://localhost:8080` (`messages.properties` and `UserServiceImpl`). Public paths must be listed in `WebSecurityConfig`.

**Registration validation** combines Bean Validation on `UserCreationDto` (including `@UniqueLogin` / `@UniqueMail`) with `NewUserDtoValidator` for the password confirmation.

CSRF protection and frame options are disabled, and the forms carry no CSRF tokens.
