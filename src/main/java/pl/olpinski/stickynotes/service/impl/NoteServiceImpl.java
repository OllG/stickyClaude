package pl.olpinski.stickynotes.service.impl;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import pl.olpinski.stickynotes.data.converter.NoteConverter;
import pl.olpinski.stickynotes.data.entity.Note;
import pl.olpinski.stickynotes.data.dto.NoteCreationDto;
import pl.olpinski.stickynotes.data.dto.NoteDto;
import pl.olpinski.stickynotes.data.repository.NoteRepository;
import pl.olpinski.stickynotes.data.repository.UserRepository;
import pl.olpinski.stickynotes.service.NoteService;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class NoteServiceImpl implements NoteService {

    private Logger logger = LoggerFactory.getLogger(NoteServiceImpl.class);
    private NoteRepository noteRepository;
    private NoteConverter noteConverter;
    private UserRepository userRepository;

    public NoteServiceImpl(NoteRepository noteRepository, NoteConverter noteConverter) {
        this.noteRepository = noteRepository;
        this.noteConverter = noteConverter;
    }

    @Override
    public NoteDto getNoteById(Long idPerUser, Long userId){
        Optional<Note> optNote = findGlobalNoteId(idPerUser, userId).flatMap(noteRepository::findById);
        if (optNote.isPresent()){
            NoteDto note = noteConverter.convert(optNote.get());
            return note;
        }
        throw new RuntimeException("podano nieistniejace id do metody getNoteById()");
    }

    @Override
    public boolean HasAccess(Long idPerUser, Long userId)
    {
        return findGlobalNoteId(idPerUser, userId).isPresent();
    }

    @Override
    public NoteDto createNote(NoteCreationDto noteDto) {
        Note note = noteConverter.createNewNoteConversion(noteDto);
        note.setIdPerUser(nextIdPerUser(noteDto.getUserId()));
        note.setCreationTime(LocalDateTime.now());
        return noteConverter.convert(noteRepository.save(note));
    }

    @Override
    public NoteDto editNote(NoteDto noteDto) {
        Optional<Note> optNote = findGlobalNoteId(noteDto.getId(), noteDto.getUserId())
                .flatMap(noteRepository::findById);
        if (!optNote.isPresent()){
            throw new RuntimeException("Próbujesz edytować notatkę, która nie istnieje");
        }
        Note editedNote = noteConverter.editNoteConversion(noteDto, optNote.get());
        editedNote.setCreationTime(optNote.get().getCreationTime());
        editedNote.setLastEditionTime(LocalDateTime.now());
        Note savedNote = noteRepository.save(editedNote);
        return noteConverter.convert(savedNote);
    }

    @Override
    public void RemoveNote(Long idPerUser, Long userId) {
        findGlobalNoteId(idPerUser, userId).ifPresent(noteRepository::deleteById);
    }

    private Optional<Long> findGlobalNoteId(Long idPerUser, Long userId) {
        return noteRepository.findByUserIdAndIdPerUser(userId, idPerUser).map(Note::getId);
    }

    private Long nextIdPerUser(Long userId) {
        return noteRepository.findTopByUserIdOrderByIdPerUserDesc(userId)
                .map(note -> note.getIdPerUser() + 1)
                .orElse(1L);
    }
}
