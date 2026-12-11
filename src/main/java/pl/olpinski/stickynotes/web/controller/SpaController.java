package pl.olpinski.stickynotes.web.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the React app for client-side routes (deep links, mailed links).
 * Paths containing a dot are static files; /api/** is handled by the REST controllers.
 */
@Controller
public class SpaController {

    @GetMapping({"/",
            "/{path:^(?!api$|h2-console$)[^\\.]*}",
            "/{first:^(?!api$|h2-console$)[^\\.]*}/**/{path:[^\\.]*}"})
    public String forward() {
        return "forward:/index.html";
    }
}
