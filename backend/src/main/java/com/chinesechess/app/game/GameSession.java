package com.chinesechess.app.game;

import java.util.List;

public record GameSession(
        String id,
        String mode,
        List<String> players,
        String currentTurn,
        String status,
        String winner
) {}
