package com.propmanagment.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api")
public class ChatController {

    @Value("${openai.api.key}")
    private String openaiApiKey;

    private final WebClient webClient;

    public ChatController() {
        this.webClient = WebClient.builder()
                .baseUrl("https://api.openai.com/v1")
                .build();
    }

    @PostMapping("/chat")
    public Mono<Map<String, String>> chat(@RequestBody Map<String, String> payload) {
        String userMessage = payload.get("message");

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4o-mini");
        requestBody.put("messages", List.of(
                Map.of("role", "user", "content", userMessage)
        ));

        return webClient.post()
                .uri("/chat/completions")
                .header("Authorization", "Bearer " + openaiApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(Map.class)
                .map(response -> {
                    try {
                        List choices = (List) response.get("choices");
                        Map choice0 = (Map) choices.get(0);
                        Map message = (Map) choice0.get("message");
                        String botMessage = message.get("content").toString();

                        Map<String, String> result = new HashMap<>();
                        result.put("response", botMessage);
                        return result;
                    } catch (Exception e) {
                        Map<String, String> result = new HashMap<>();
                        result.put("response", "Error parsing OpenAI response");
                        return result;
                    }
                })
                .onErrorResume(err -> {
                    Map<String, String> result = new HashMap<>();
                    result.put("response", "OpenAI API Error: " + err.getMessage());
                    return Mono.just(result);
                });
    }
}
