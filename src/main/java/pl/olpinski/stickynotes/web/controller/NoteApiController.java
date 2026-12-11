package pl.olpinski.stickynotes.web.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import pl.olpinski.stickynotes.data.dto.NoteCreationDto;
import pl.olpinski.stickynotes.data.dto.NoteDto;
import pl.olpinski.stickynotes.service.NoteService;
import pl.olpinski.stickynotes.service.UserService;
import pl.olpinski.stickynotes.web.exceptions.NotFoundException;

import java.util.List;

/**
 * Note ids in this API are always Note.idPerUser. Every handler that takes an id
 * must check access with requireAccess().
 */
@RestController
@RequestMapping("/api/notes")
public class NoteApiController {

    private final NoteService noteService;
    private final UserService userService;

    public NoteApiController(NoteService noteService, UserService userService) {
        this.noteService = noteService;
        this.userService = userService;
    }

    @GetMapping
    public List<NoteDto> list(Authentication authentication) {
        return userService.findUserById(userId(authentication)).getNotes();
    }

    /** Saves the custom board order: body is the list of note ids, first = top-left. */
    @PutMapping("/order")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reorder(@RequestBody List<Long> order, Authentication authentication) {
        Long userId = userId(authentication);
        for (Long id : order) {
            requireAccess(id, userId);
        }
        noteService.reorderNotes(userId, order);
    }

    @GetMapping("/{id}")
    public NoteDto get(@PathVariable Long id, Authentication authentication) {
        Long userId = userId(authentication);
        requireAccess(id, userId);
        return noteService.getNoteById(id, userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NoteDto create(@RequestBody NoteCreationDto noteCreationDto, Authentication authentication) {
        noteCreationDto.setUserId(userId(authentication));
        return noteService.createNote(noteCreationDto);
    }

    @PutMapping("/{id}")
    public NoteDto update(@PathVariable Long id, @RequestBody NoteDto noteDto, Authentication authentication) {
        Long userId = userId(authentication);
        requireAccess(id, userId);
        noteDto.setId(id);
        noteDto.setUserId(userId);
        return noteService.editNote(noteDto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication authentication) {
        Long userId = userId(authentication);
        requireAccess(id, userId);
        noteService.RemoveNote(id, userId);
    }

    private void requireAccess(Long idPerUser, Long userId) {
        if (!noteService.HasAccess(idPerUser, userId)) {
            throw new NotFoundException("Note not found");
        }
    }

    private static Long userId(Authentication authentication) {
        return (Long) authentication.getPrincipal();
    }
}
