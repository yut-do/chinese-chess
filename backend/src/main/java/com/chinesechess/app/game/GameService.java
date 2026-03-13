package com.chinesechess.app.game;

import com.chinesechess.app.result.ResultService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class GameService {

    private final List<GameSession> games = new CopyOnWriteArrayList<>();
    private final ResultService resultService;

    public GameService(ResultService resultService) {
        this.resultService = resultService;
    }

    public List<GameSession> listGames() {
        return new ArrayList<>(games);
    }

    public GameSession createGame(String mode, String playerOne, String playerTwo) {
        GameSession session = new GameSession(
                UUID.randomUUID().toString(),
                mode,
                List.of(playerOne, playerTwo),
                "RED",
                "IN_PROGRESS",
                ""
        );
        games.add(session);
        return session;
    }

    public GameSession finishGame(String gameId, String winner, String result) {
        for (int index = 0; index < games.size(); index++) {
            GameSession game = games.get(index);
            if (game.id().equals(gameId)) {
                GameSession finished = new GameSession(
                        game.id(),
                        game.mode(),
                        game.players(),
                        game.currentTurn(),
                        "FINISHED",
                        winner
                );
                games.set(index, finished);
                resultService.addResult(finished, result);
                return finished;
            }
        }
        throw new IllegalArgumentException("Game not found: " + gameId);
    }
}
