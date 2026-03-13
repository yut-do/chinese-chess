package com.chinesechess.app.result;

import com.chinesechess.app.game.GameSession;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class ResultService {

    private final List<ResultRecord> results = new CopyOnWriteArrayList<>();

    public ResultService() {
        results.add(new ResultRecord(
                UUID.randomUUID().toString(),
                "seed-1",
                "CPU",
                "CPU Lv.1",
                "WIN",
                "2026-03-12T21:15:00"
        ));
    }

    public List<ResultRecord> listResults() {
        return new ArrayList<>(results);
    }

    public void addResult(GameSession gameSession, String result) {
        String opponent = gameSession.players().size() > 1 ? gameSession.players().get(1) : "Unknown";
        results.add(0, new ResultRecord(
                UUID.randomUUID().toString(),
                gameSession.id(),
                gameSession.mode(),
                opponent,
                result,
                LocalDateTime.now().toString()
        ));
    }
}
