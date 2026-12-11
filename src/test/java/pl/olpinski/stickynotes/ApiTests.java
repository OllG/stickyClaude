package pl.olpinski.stickynotes;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.hasKey;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@RunWith(SpringRunner.class)
@SpringBootTest(properties = "spring.mail.host=localhost")
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
public class ApiTests {

    @Autowired
    private MockMvc mvc;

    private MockHttpSession login(String login) throws Exception {
        return (MockHttpSession) mvc.perform(post("/api/auth/login")
                .param("login", login).param("password", "qwerty"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.login").value(login))
                .andReturn().getRequest().getSession();
    }

    @Test
    public void unauthenticatedApiReturns401() throws Exception {
        mvc.perform(get("/api/notes")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    public void badLoginReturnsMessage() throws Exception {
        mvc.perform(post("/api/auth/login").param("login", "Mike").param("password", "nope"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.errorType").value(1));
    }

    @Test
    public void noteCrudUsesPerUserIds() throws Exception {
        MockHttpSession mike = login("Mike");

        mvc.perform(get("/api/auth/me").session(mike)).andExpect(jsonPath("$.id").value(1));
        mvc.perform(get("/api/notes").session(mike)).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(13)));

        mvc.perform(post("/api/notes").session(mike).contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Hello\",\"content\":\"World\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(14));

        mvc.perform(put("/api/notes/14").session(mike).contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Edited\",\"content\":\"World\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Edited"));

        mvc.perform(delete("/api/notes/14").session(mike)).andExpect(status().isNoContent());
        mvc.perform(get("/api/notes/14").session(mike)).andExpect(status().isNotFound());
    }

    @Test
    public void usersCannotTouchOthersNotes() throws Exception {
        MockHttpSession anna = login("Anna");
        mvc.perform(get("/api/notes/13").session(anna)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/notes/13").session(anna)).andExpect(status().isNotFound());
        mvc.perform(get("/api/notes/1").session(anna)).andExpect(jsonPath("$.title").value("Learning Japanese, day one"));
    }

    @Test
    public void customOrderIsSavedAndSurvivesEdits() throws Exception {
        MockHttpSession anna = login("Anna");

        mvc.perform(put("/api/notes/order").session(anna).contentType(MediaType.APPLICATION_JSON)
                .content("[3,1]"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/notes/3").session(anna)).andExpect(jsonPath("$.position").value(0));
        mvc.perform(get("/api/notes/1").session(anna)).andExpect(jsonPath("$.position").value(1));
        // notes left out of the list keep coming after the listed ones
        mvc.perform(get("/api/notes/2").session(anna)).andExpect(jsonPath("$.position").value(2));

        mvc.perform(put("/api/notes/3").session(anna).contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Edited\",\"content\":\"x\"}"))
                .andExpect(jsonPath("$.position").value(0));

        // another user's note id (Mike has 13 notes, Anna has 6) is rejected
        mvc.perform(put("/api/notes/order").session(anna).contentType(MediaType.APPLICATION_JSON)
                .content("[13,1]"))
                .andExpect(status().isNotFound());
        mvc.perform(put("/api/notes/order").session(anna).contentType(MediaType.APPLICATION_JSON)
                .content("[1,1]"))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void userDetailsHidePassword() throws Exception {
        MockHttpSession mike = login("Mike");
        mvc.perform(get("/api/user").session(mike))
                .andExpect(jsonPath("$.login").value("Mike"))
                .andExpect(jsonPath("$", not(hasKey("password"))));
    }

    @Test
    public void registrationValidatesFields() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content("{\"login\":\"Mike\",\"password\":\"123456\",\"confPassword\":\"654321\","
                        + "\"mail\":\"x@y.pl\",\"firstName\":\"Jan\",\"lastName\":\"Kowalski\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.login").exists())
                .andExpect(jsonPath("$.fieldErrors.confPassword").value("Passwords do not match"));
    }

    @Test
    public void spaRoutesForwardToIndex() throws Exception {
        mvc.perform(get("/notes/3")).andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/activate")).andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/a/b/c")).andExpect(forwardedUrl("/index.html"));
        // static files and unknown API paths must not get the SPA shell
        mvc.perform(get("/assets/index-abc.js")).andExpect(forwardedUrl(null));
        mvc.perform(get("/api/nope")).andExpect(forwardedUrl(null));
    }
}
