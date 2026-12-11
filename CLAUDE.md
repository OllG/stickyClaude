# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Full-stack note-taking app. The backend is Spring Boot 2.1.1, serving a JSON REST API under `/api` with Spring Security (session cookie), Spring Data JPA and in-memory H2. The frontend is a React 18 + TypeScript + Vite + Tailwind v4 SPA in `frontend/`. Accounts are activated by e-mail; password reset and e-mail change also go through mailed links.

## Commands

```bash
./gradlew bootRun -q                 # run on :8080 (builds the frontend first)
./gradlew build -q                   # npm build, compile, test, package
./gradlew test -q -PskipFrontend     # backend tests only, without the npm build
./gradlew test -q -PskipFrontend --tests 'pl.olpinski.stickynotes.ApiTests'
cd frontend && npm run dev           # Vite on :5173, proxies /api to :8080
cd frontend && npm run typecheck     # tsc
```

- The Gradle wrapper is 4.10.2, so it needs JDK 8–11 (source level 1.8). Newer JDKs fail.
- Gradle runs the system `npm` (`npmInstall`/`npmBuild` Exec tasks). Vite writes to `build/frontend`, and `processResources` copies that into `static/` in the jar. `-PskipFrontend` skips both tasks.
- No linter is configured. Tests are JUnit 4: `StickyNotesApplicationTests` (context load), `NoteServiceTests`, and `ApiTests` (MockMvc over the REST API and the SPA fallback).

## Mail configuration

`application.properties` holds only a commented-out SMTP template. Real settings (and HTTPS) live in the git-ignored `src/main/resources/application.yml` and `keystore.p12`.

Without `spring.mail.host`, Spring Boot creates no `JavaMailSender`, so `MailServiceImpl` cannot be wired and startup (including `contextLoads`) fails. For local work without SMTP, set `SPRING_MAIL_HOST=localhost`. Actions that send mail will still fail unless a server is listening; registration sends before it saves the user.

## Dev data

`data.sql` seeds the users `Mike` and `Anna` (both password `qwerty`) with notes; seeded global ids start at 101 so they differ from `idPerUser`. The H2 console is at `/h2-console` (JDBC URL `jdbc:h2:mem:testdb`). All data is lost on restart.

## Architecture

Code is under `pl.olpinski.stickynotes`. The flow is `web.controller` → `service` (interface, with `service.impl`) → `data.repository`. Hand-written classes in `data.converter` map entities to and from DTOs.

**Web layer**: `web.controller` holds REST controllers only: `AuthController` (`/api/auth`: me, register, activate, resend-activation, reset-password, new-password, confirm-mail), `NoteApiController` (`/api/notes`), and `UserApiController` (`/api/user`). `ApiExceptionHandler` maps exceptions to JSON: `NotFoundException` becomes 404, other `RuntimeException`s become 400 `{message}`, and validation errors become 400 `{message, fieldErrors}`. `SpaController` forwards dot-less non-`/api` paths to `/index.html`, so client routes and deep links work.

**Authentication** is custom. `DatabaseAuthenticationProvider` checks the password and `UserStatus` (`NEW` / `ACTIVATED` / `DISABLED`). Spring Security's form login handles `POST /api/auth/login` (form params `login`, `password`); `WebSecurityConfig` returns 200 `{id, login}` on success and 401 `{message, errorType}` on failure. `POST /api/auth/logout` returns 200, and unauthenticated `/api/**` requests get 401 (no redirects). There is no `UserDetailsService` and no authorities. `UserDto`/`UserDetailsDto` mark `password` with `@JsonIgnore`.

**The principal is the user's `Long` id**; cast `authentication.getPrincipal()` to `Long`. The login is stored in `authentication.getDetails()` for display (the navbar), so `authentication.getName()` on an authenticated user returns the id as text.

**Note ids**: the web layer (URLs, forms, `NoteDto.id`) only ever sees `Note.idPerUser`, numbered per owner (highest + 1). The global `Note.id` stays inside the service and data layers; `NoteServiceImpl.findGlobalNoteId` translates between them.

**Authorization** for notes is a manual `requireAccess(idPerUser, userId)` call (wrapping `NoteService.HasAccess`, 404 on failure) in each `NoteApiController` handler, so new note endpoints must call it themselves. The controller always sets `userId` from the principal, never from the request body. `PUT /api/notes/order` (list of ids) checks every id, then `NoteService.reorderNotes` stores `Note.position` (column `board_position`; `null` = never arranged, shown first). `NoteConverter.editNoteConversion` must keep copying `position`, or edits reset it.

**Mailed links** all rely on the single `User.token` field, which is regenerated on registration, activation, reset request, password change and mail change, so a newer flow invalidates older links. A pending new address is held in `User.tempMail`. Links go to the SPA routes `/activate`, `/new-password` and `/confirm-mail`, prefixed with `app.base-url` (`application.properties`, used in `messages.properties` and `UserServiceImpl`); those pages call the matching `/api/auth/*` endpoint. All of `/api/auth/**` except `/me` is public; any other new public API path must be listed in `WebSecurityConfig`.

**Registration validation** combines Bean Validation on `UserCreationDto` (including `@UniqueLogin` / `@UniqueMail`) with `NewUserDtoValidator` for the password confirmation.

CSRF protection and frame options are disabled.

## Frontend (`frontend/src`)

- `api.ts`: typed `fetch` client (`credentials: 'include'`). A 401 on an authenticated call triggers the handler set by `auth.tsx`.
- `auth.tsx`: `AuthProvider` (loads `/api/auth/me`), `RequireAuth`, `GuestOnly`. `toast.tsx`: toast notifications.
- `pages/Board.tsx` is the main screen. The editor modal is driven by the URL (`/notes/new`, `/notes/:id`). Note colour and tilt come from the id (`lib/notes.ts`). The "Custom order" sort mode renders `components/SortableBoard.tsx` (dnd-kit: mouse drag with a 6px threshold so clicks still open notes, long-press on touch, Space/arrows on keyboard). It updates optimistically and rolls back if the save fails. Dragging is disabled while a search is active.
- Styling is Tailwind v4 configured in `index.css` (`@theme`, custom utilities `bg-board`, `bg-paper`, `note-shadow`, `lined`). Fonts are bundled via `@fontsource` (Inter, Caveat as `font-hand`).
