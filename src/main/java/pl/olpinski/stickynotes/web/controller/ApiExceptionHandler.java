package pl.olpinski.stickynotes.web.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import pl.olpinski.stickynotes.web.exceptions.NotFoundException;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice(basePackages = "pl.olpinski.stickynotes.web.controller")
public class ApiExceptionHandler {

    private final Logger logger = LoggerFactory.getLogger(ApiExceptionHandler.class);
    private final MessageSource messageSource;

    public ApiExceptionHandler(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, Object>> notFound(NotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(message(e.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> invalid(MethodArgumentNotValidException e) {
        return validationErrors(e.getBindingResult());
    }

    @ExceptionHandler(BindException.class)
    public ResponseEntity<Map<String, Object>> invalid(BindException e) {
        return validationErrors(e.getBindingResult());
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> badRequest(RuntimeException e) {
        logger.warn("Request failed", e);
        String msg = e.getMessage() != null ? e.getMessage() : "Something went wrong";
        return ResponseEntity.badRequest().body(message(msg));
    }

    private ResponseEntity<Map<String, Object>> validationErrors(BindingResult result) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError error : result.getFieldErrors()) {
            fieldErrors.putIfAbsent(error.getField(), messageSource.getMessage(error, LocaleContextHolder.getLocale()));
        }
        Map<String, Object> body = message("Please correct the highlighted fields.");
        body.put("fieldErrors", fieldErrors);
        return ResponseEntity.badRequest().body(body);
    }

    static Map<String, Object> message(String msg) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", msg);
        return body;
    }

    static Map<String, Object> ok() {
        return Collections.singletonMap("ok", true);
    }
}
