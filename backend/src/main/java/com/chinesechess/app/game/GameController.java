package com.chinesechess.app.game;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/games")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @GetMapping
    public List<GameSession> listGames() {
        return gameService.listGames();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GameSession create(@Valid @RequestBody CreateGameRequest request) {
        return gameService.createGame(request.mode(), request.playerOne(), request.playerTwo());
    }

    @PostMapping("/{gameId}/finish")
    public GameSession finish(@PathVariable String gameId, @Valid @RequestBody FinishGameRequest request) {
        return gameService.finishGame(gameId, request.winner(), request.result());
    }

    public record CreateGameRequest(
            @NotBlank String mode,
            @NotBlank String playerOne,
            @NotBlank String playerTwo
    ) {}

    public record FinishGameRequest(
            @NotBlank String winner,
            @NotBlank String result
    ) {}
}
