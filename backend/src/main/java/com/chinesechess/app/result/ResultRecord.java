package com.chinesechess.app.result;

public record ResultRecord(
        String id,
        String gameId,
        String mode,
        String opponent,
        String result,
        String playedAt
) {}
