package pl.olpinski.stickynotes.service;

import pl.olpinski.stickynotes.data.dto.NoteCreationDto;
import pl.olpinski.stickynotes.data.dto.NoteDto;

public interface NoteService {

    NoteDto getNoteById(Long idPerUser, Long userId);

    NoteDto createNote(NoteCreationDto noteCreationDto);

    NoteDto editNote(NoteDto noteDto);

    void RemoveNote(Long idPerUser, Long userId);

    public boolean HasAccess(Long idPerUser, Long userId);
}
