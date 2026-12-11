<b>StickyNotes</b>

Full-stack note-taking app: a Spring Boot REST API with a React single-page frontend.

- CRUD operations on notes linked to a user account, shown as a cork board of sticky notes
- Registration of an account with e-mail confirmation
- Password reset via the attached e-mail
- Changing the e-mail attached to the account

Used in this project:

- Backend: Spring Boot 2.1, Spring MVC (REST), Spring Data JPA, Spring Security (session cookie), H2, Gradle
- Frontend: React 18, TypeScript, Vite, Tailwind CSS, React Router

## Running

Requires JDK 8–11 and Node.js with npm.

```bash
SPRING_MAIL_HOST=localhost ./gradlew bootRun    # builds the frontend too, serves everything on :8080
```

Log in as `Mike` or `Anna` (password `qwerty`).

For frontend development with hot reload, run the backend as above (or with `-PskipFrontend`), then:

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173, proxies /api to :8080
```

## Mail settings

The YAML file with the mail sender and HTTPS properties is not in the repository, so passwords stay private.
`application.properties` has a template you can fill in so the application can send confirmation mails.
Links in the mails use `app.base-url` (default `http://localhost:8080`).
