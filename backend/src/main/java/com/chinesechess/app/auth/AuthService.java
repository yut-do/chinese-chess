package com.chinesechess.app.auth;

import com.chinesechess.app.user.UserProfile;
import com.chinesechess.app.user.UserService;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserService userService;

    public AuthService(UserService userService) {
        this.userService = userService;
    }

    public AuthController.AuthResponse register(AuthController.RegisterRequest request) {
        UserProfile user = userService.createUser(request.username(), request.displayName());
        return new AuthController.AuthResponse("mvp-token-" + user.id(), user);
    }

    public AuthController.AuthResponse login(AuthController.LoginRequest request) {
        UserProfile user = userService.findOrCreateUser(request.username());
        return new AuthController.AuthResponse("mvp-token-" + user.id(), user);
    }
}
