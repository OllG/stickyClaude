package pl.olpinski.stickynotes.web.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import pl.olpinski.stickynotes.data.dto.UserDetailsDto;
import pl.olpinski.stickynotes.service.UserService;

import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserApiController {

    private final UserService userService;

    public UserApiController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public UserDetailsDto details(Authentication authentication) {
        return userService.getDetails((Long) authentication.getPrincipal());
    }

    @PostMapping("/mail")
    public Map<String, Object> changeMail(@RequestBody Map<String, String> body, Authentication authentication) {
        String mail = body.get("mail");
        if (mail == null || !mail.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new RuntimeException("Please enter a valid e-mail address");
        }
        if (userService.isMailRegistered(mail)) {
            throw new RuntimeException("This e-mail is already in use");
        }
        userService.setNewTempMail((Long) authentication.getPrincipal(), mail);
        return ApiExceptionHandler.message("Confirmation link sent to " + mail);
    }
}
