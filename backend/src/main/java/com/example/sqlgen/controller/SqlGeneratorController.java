package com.example.sqlgen.controller;

import com.example.sqlgen.dto.SqlGenerateRequest;
import com.example.sqlgen.dto.SqlGenerateResponse;
import com.example.sqlgen.service.OpenAiService;
import com.example.sqlgen.util.SqlSafetyValidator;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sql")
public class SqlGeneratorController {

    private final OpenAiService openAiService;

    public SqlGeneratorController(OpenAiService openAiService) {
        this.openAiService = openAiService;
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generate(@Valid @RequestBody SqlGenerateRequest request) {
        SqlGenerateResponse resp = openAiService.generateSql(request);

        SqlSafetyValidator.Result result = SqlSafetyValidator.validateAndFix(resp.getSql());
        if (!result.ok()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("SQL validation failed: " + result.message()));
        }

        resp.setSql(result.sql());
        return ResponseEntity.ok(resp);
    }

    public record ErrorResponse(String message) {
    }
}