package pl.olpinski.stickynotes.service;

import pl.olpinski.stickynotes.data.dto.NoteCreationDto;
import pl.olpinski.stickynotes.data.dto.NoteDto;

import java.util.List;

public interface NoteService {

    NoteDto getNoteById(Long idPerUser, Long userId);

    NoteDto createNote(NoteCreationDto noteCreationDto);

    NoteDto editNote(NoteDto noteDto);

    void RemoveNote(Long idPerUser, Long userId);

    public boolean HasAccess(Long idPerUser, Long userId);

    /**
     * Stores the user's custom board order. Listed notes get positions 0..n-1 in list order;
     * any notes not listed keep their relative order after them.
     */
    void reorderNotes(Long userId, List<Long> idPerUserOrder);
}
