package pl.olpinski.stickynotes;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.junit4.SpringRunner;
import pl.olpinski.stickynotes.data.dto.NoteCreationDto;
import pl.olpinski.stickynotes.data.dto.NoteDto;
import pl.olpinski.stickynotes.service.NoteService;
import pl.olpinski.stickynotes.service.UserService;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import static org.junit.Assert.*;

@RunWith(SpringRunner.class)
@SpringBootTest(properties = "spring.mail.host=localhost")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
public class NoteServiceTests {

    private static final Long MIKE = 1L;
    private static final Long ANNA = 2L;

    @Autowired
    private NoteService noteService;

    @Autowired
    private UserService userService;

    @Test
    public void sameIdResolvesToEachUsersOwnNote() {
        assertEquals("Plan: finally learn to juggle", noteService.getNoteById(1L, MIKE).getTitle());
        assertEquals("Learning Japanese, day one", noteService.getNoteById(1L, ANNA).getTitle());
        assertTrue(noteService.HasAccess(13L, MIKE));
        assertFalse(noteService.HasAccess(13L, ANNA));
        assertFalse("global id must not work", noteService.HasAccess(108L, ANNA));
    }

    @Test
    public void createEditAndDeleteUsePerUserId() {
        NoteDto created = noteService.createNote(new NoteCreationDto(ANNA, "new", "text"));
        assertEquals(Long.valueOf(7), created.getId());

        created.setTitle("edited");
        assertEquals(Long.valueOf(7), noteService.editNote(created).getId());
        assertEquals("edited", noteService.getNoteById(7L, ANNA).getTitle());

        noteService.RemoveNote(1L, ANNA);
        assertFalse(noteService.HasAccess(1L, ANNA));
        assertTrue(noteService.HasAccess(1L, MIKE));
    }

    @Test
    public void notesAreListedByLastChangeNewestFirst() {
        assertEquals(ids(2, 5, 13, 12, 11, 10, 9, 8, 7, 6, 4, 3, 1), listedIds(MIKE));
        assertEquals(ids(1, 3, 6, 5, 4, 2), listedIds(ANNA));

        noteService.editNote(noteService.getNoteById(2L, ANNA));
        assertEquals(ids(2, 1, 3, 6, 5, 4), listedIds(ANNA));
    }

    private List<Long> listedIds(Long userId) {
        return userService.findUserById(userId).getNotes().stream().map(NoteDto::getId).collect(Collectors.toList());
    }

    private static List<Long> ids(long... values) {
        return Arrays.stream(values).boxed().collect(Collectors.toList());
    }
}
