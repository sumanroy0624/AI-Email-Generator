package com.email.writer.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;

    public EmailGeneratorService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    @Value("${gemini.api.url}")
    private String geminiApiUrl;
    @Value("${gemini.api.key}")
    private String geminiApiKey;


    public String generateEmailReply(EmailRequest emailRequest){
        // Build the prompt
        String prompt=buildPrompt(emailRequest);
        // Craft a request
        Map<String, Object> requestBody=Map.of(
                "contents", new Object[]{
                        Map.of("parts",new Object[]{
                                Map.of("text",prompt)
                        })
                }
        );
        // Do a request and get response

        String response=webClient.post()
                .uri(geminiApiUrl+geminiApiKey)
                .header("Content-Type","application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();



        // Return response
        return extractResponseContext(response);
    }

    private String extractResponseContext(String response) {
        try{
            ObjectMapper mapper=new ObjectMapper();
            JsonNode rootNode=mapper.readTree(response);
            return rootNode.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();
        }catch (Exception e){
            return "Error processing request"+e.getMessage();
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {


        StringBuilder prompt=new StringBuilder();
        prompt.append("My name is Suman Roy, Generate a professional email reply for the following email content which i going to reply directly and don't give options write only one. " +
                "Please don't generate subject line");
        if(emailRequest.getTone()!=null && !emailRequest.getTone().isEmpty())
            prompt.append("Use a").append(emailRequest.getTone()).append("tone.");

        prompt.append("\n Original email:\n").append(emailRequest.getEmailContent());
        return  prompt.toString();
    }
}
