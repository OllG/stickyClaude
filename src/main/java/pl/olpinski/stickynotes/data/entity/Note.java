package pl.olpinski.stickynotes.data.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"USER_ID", "id_per_user"}))
public class Note {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // note number within its owner's notes; the only id the web layer sees
    @Column(name = "id_per_user")
    private Long idPerUser;

    @ManyToOne
    @JoinColumn(name = "USER_ID")
    private User user;
    private String title;


    @Column(length = 10000)
    private String content;
    private LocalDateTime creationTime;
    private LocalDateTime lastEditionTime;

    // place on the board in the "custom order" mode; null = never arranged (shown first)
    @Column(name = "board_position")
    private Integer position;

    @PreRemove
    private  void RemoveFromUser()
    {
        user.RemoveNote(this);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getIdPerUser() {
        return idPerUser;
    }

    public void setIdPerUser(Long idPerUser) {
        this.idPerUser = idPerUser;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getCreationTime() {
        return creationTime;
    }

    public void setCreationTime(LocalDateTime creationTime) {
        this.creationTime = creationTime;
    }

    public LocalDateTime getLastEditionTime() {
        return lastEditionTime;
    }

    public void setLastEditionTime(LocalDateTime lastEditionTime) {
        this.lastEditionTime = lastEditionTime;
    }

    public Integer getPosition() {
        return position;
    }

    public void setPosition(Integer position) {
        this.position = position;
    }
}
