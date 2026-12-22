package app.counter.auth;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
class AuthFailureHandler extends SimpleUrlAuthenticationFailureHandler {

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
                                        AuthenticationException exception) throws IOException, ServletException {
        response.setContentType("application/json");
        String code;
        int status;
        if (exception instanceof BadCredentialsException) {
            code = "INVALID_CREDENTIALS";
            status = 401;
        } else if (exception instanceof DisabledException) {
            code = "ACCOUNT_INACTIVE";
            status = 403;
        } else {
            code = "INVALID_CREDENTIALS";
            status = 401;
        }
        response.setStatus(status);
        response.getWriter().write("{\"code\":\"" + code + "\"}");
    }
}