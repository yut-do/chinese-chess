package com.chinesechess.app.user;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class UserService {

    private final Map<String, UserProfile> usersByUsername = new ConcurrentHashMap<>();

    public UserProfile createUser(String username, String displayName) {
        return usersByUsername.computeIfAbsent(username,
                key -> new UserProfile(UUID.randomUUID().toString(), key, displayName));
    }

    public UserProfile findOrCreateUser(String username) {
        return usersByUsername.computeIfAbsent(username,
                key -> new UserProfile(UUID.randomUUID().toString(), key, username));
    }
}
