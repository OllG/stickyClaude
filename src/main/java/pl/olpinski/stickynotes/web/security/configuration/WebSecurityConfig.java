package pl.olpinski.stickynotes.web.security.configuration;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import pl.olpinski.stickynotes.web.exceptions.DisabledUserException;
import pl.olpinski.stickynotes.web.exceptions.NotActivatedUserException;
import pl.olpinski.stickynotes.web.security.provider.DatabaseAuthenticationProvider;

import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

@Configuration
@EnableWebSecurity
public class WebSecurityConfig extends WebSecurityConfigurerAdapter {

    private final DatabaseAuthenticationProvider authenticationProvider;
    private final ObjectMapper objectMapper;

    public WebSecurityConfig(DatabaseAuthenticationProvider authenticationProvider, ObjectMapper objectMapper) {
        this.authenticationProvider = authenticationProvider;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http
                .csrf().disable()
                .authorizeRequests()
                .antMatchers("/api/auth/me").authenticated()
                .antMatchers("/api/auth/**", "/h2-console", "/h2-console/**").permitAll()
                .antMatchers("/api/**").authenticated()
                // everything else is the SPA shell and its static assets
                .anyRequest().permitAll()
                .and()
                .exceptionHandling()
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
                .and()
                .formLogin()
                .loginProcessingUrl("/api/auth/login")
                .usernameParameter("login")
                .passwordParameter("password")
                .successHandler((request, response, authentication) -> writeCurrentUser(response, authentication))
                .failureHandler((request, response, exception) -> writeFailure(response, exception))
                .permitAll()
                .and()
                .logout()
                .logoutUrl("/api/auth/logout")
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.OK))
                .permitAll()
                //enable using h2 console
                .and()
                .headers()
                .frameOptions()
                .disable();
    }

    private void writeCurrentUser(HttpServletResponse response, Authentication authentication) throws IOException {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("id", authentication.getPrincipal());
        body.put("login", authentication.getDetails());
        writeJson(response, HttpStatus.OK, body);
    }

    private void writeFailure(HttpServletResponse response, AuthenticationException exception) throws IOException {
        String errMsg;
        int errorType = 0;
        if (exception.getClass().isAssignableFrom(BadCredentialsException.class)) {
            errorType = 1;
            errMsg = "Invalid username or password.";
        } else if (exception.getClass().isAssignableFrom(NotActivatedUserException.class)) {
            errorType = 2;
            errMsg = "This user is not activated yet, please confirm your mail.";
        } else if (exception.getClass().isAssignableFrom(DisabledUserException.class)) {
            errorType = 3;
            errMsg = "This user is disabled, contact administration for help.";
        } else {
            errMsg = "Unknown error - " + exception.getMessage();
        }
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", errMsg);
        body.put("errorType", errorType);
        writeJson(response, HttpStatus.UNAUTHORIZED, body);
    }

    private void writeJson(HttpServletResponse response, HttpStatus status, Object body) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_UTF8_VALUE);
        objectMapper.writeValue(response.getWriter(), body);
    }

    @Autowired
    public void configureGlobal(AuthenticationManagerBuilder auth) throws Exception {
        auth.authenticationProvider(authenticationProvider);
    }
}
