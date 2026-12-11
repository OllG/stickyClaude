package pl.olpinski.stickynotes.web.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.*;
import pl.olpinski.stickynotes.data.dto.PasswordResetDto;
import pl.olpinski.stickynotes.data.dto.UserCreationDto;
import pl.olpinski.stickynotes.service.UserService;
import pl.olpinski.stickynotes.web.validation.NewUserDtoValidator;

import javax.validation.Valid;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Public account endpoints. Login and logout themselves are handled by Spring Security
 * at /api/auth/login and /api/auth/logout (see WebSecurityConfig).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final NewUserDtoValidator newUserDtoValidator;

    public AuthController(UserService userService, NewUserDtoValidator newUserDtoValidator) {
        this.userService = userService;
        this.newUserDtoValidator = newUserDtoValidator;
    }

    @InitBinder("userCreationDto")
    protected void initBinder(WebDataBinder binder) {
        binder.addValidators(newUserDtoValidator);
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication authentication) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("id", authentication.getPrincipal());
        body.put("login", authentication.getDetails());
        return body;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(@RequestBody @Valid UserCreationDto userCreationDto) {
        userService.registerNewUser(userCreationDto);
        return ApiExceptionHandler.message(
                "Account created. Check " + userCreationDto.getMail() + " for the activation link.");
    }

    @PostMapping("/activate")
    public Map<String, Object> activate(@RequestBody Map<String, String> body) {
        userService.activateUser(body.get("login"), body.get("token"));
        return ApiExceptionHandler.ok();
    }

    @PostMapping("/resend-activation")
    public Map<String, Object> resendActivation(@RequestBody Map<String, String> body) {
        userService.resendActivationMail(body.get("mail"));
        return ApiExceptionHandler.ok();
    }

    @PostMapping("/reset-password")
    public Map<String, Object> resetPassword(@RequestBody Map<String, String> body) {
        if (userService.findUserByMail(body.get("mail")) == null) {
            throw new RuntimeException("There is no account attached to this mail");
        }
        userService.resetPasswordAttempt(body.get("mail"));
        return ApiExceptionHandler.ok();
    }

    @GetMapping("/new-password")
    public Map<String, Object> checkResetToken(@RequestParam("login") String login,
                                               @RequestParam("token") String token) {
        requireValidToken(login, token, "This password reset link is invalid or has expired");
        return ApiExceptionHandler.ok();
    }

    @PostMapping("/new-password")
    public Map<String, Object> setNewPassword(@RequestBody Map<String, String> body) {
        String login = body.get("login");
        String token = body.get("token");
        String password = body.get("password");
        requireValidToken(login, token, "Error while changing password");
        if (password == null || password.length() < 6) {
            throw new RuntimeException("Password must have at least 6 characters");
        }
        userService.changeUserPassword(login, token, password);
        return ApiExceptionHandler.ok();
    }

    @PostMapping("/confirm-mail")
    public Map<String, Object> confirmMail(@RequestBody Map<String, String> body) {
        String login = body.get("login");
        String token = body.get("token");
        if (login == null || token == null || !userService.isLoginTaken(login)
                || !token.equals(userService.getTokenByLogin(login))) {
            throw new RuntimeException("Error while trying to change mail");
        }
        userService.confirmNewMail(login);
        return ApiExceptionHandler.ok();
    }

    private void requireValidToken(String login, String token, String error) {
        if (login == null || token == null || !userService.isLoginTaken(login)) {
            throw new RuntimeException(error);
        }
        PasswordResetDto user = userService.resetPasswordDto(login);
        if (!token.equals(user.getToken())) {
            throw new RuntimeException(error);
        }
    }
}
