package pl.olpinski.stickynotes.data.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import pl.olpinski.stickynotes.data.entity.Note;

import java.util.List;
import java.util.Optional;

@Repository
public interface NoteRepository extends CrudRepository <Note, Long> {

    Optional<Note> findByUserIdAndIdPerUser(Long userId, Long idPerUser);

    Optional<Note> findTopByUserIdOrderByIdPerUserDesc(Long userId);

    List<Note> findAllByUserId(Long userId);
}
