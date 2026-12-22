package com.servify.controller;

import com.servify.dto.ServifyDtos.ProviderDto;
import com.servify.entity.ProviderProfile;
import com.servify.repository.ProviderProfileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import java.util.*;

@RestController
@RequestMapping("/api/assistant")
public class AssistantController {

    private static final Map<String, List<String>> CATEGORY_KEYWORDS = Map.ofEntries(
        Map.entry("Plumbing", List.of("plumb", "pipe", "leak", "tap", "sink", "water", "drain", "motor", "tank", "toilet", "bathroom")),
        Map.entry("Electrical", List.of("electr", "wire", "wiring", "mcb", "short circuit", "spark", "fan", "light", "switch", "inverter", "ups", "power")),
        Map.entry("AC Repair", List.of("ac", "air condition", "cool", "gas", "compressor", "split")),
        Map.entry("Carpentry", List.of("carpent", "wood", "door", "lock", "hinge", "wardrobe", "furniture", "shelf", "table")),
        Map.entry("Painting", List.of("paint", "wall", "waterproof", "primer", "texture")),
        Map.entry("Cleaning", List.of("clean", "deep clean", "sanitize", "sofa", "grease", "carpet", "maid")),
        Map.entry("Mechanic", List.of("car", "bike", "vehicle", "battery", "jumpstart", "puncture", "engine", "brake", "mechanic")),
        Map.entry("Tech Support", List.of("laptop", "wifi", "router", "cctv", "computer", "internet", "pc")),
        Map.entry("Tutors", List.of("tutor", "teach", "tuition", "math", "exam", "coding", "study")),
        Map.entry("Packers & Movers", List.of("pack", "move", "shift", "relocat", "luggage", "truck")),
        Map.entry("Home Repairs", List.of("drill", "mount", "handyman", "fix", "repair", "tv mount"))
    );

    private final ProviderProfileRepository providerRepo;
    private final RestClient restClient;

    @Value("${servify.gemini.api-key:}")
    private String geminiApiKey;

    public AssistantController(ProviderProfileRepository providerRepo) {
        this.providerRepo = providerRepo;
        this.restClient = RestClient.create();
    }

    @PostMapping("/recommend")
    public Map<String, Object> recommend(@RequestBody Map<String, Object> body) {
        String message = String.valueOf(body.getOrDefault("message", "")).trim();
        String city = String.valueOf(body.getOrDefault("city", "")).trim();
        boolean urgentRequested = Boolean.parseBoolean(String.valueOf(body.getOrDefault("emergency", "false")));

        if (message.isBlank()) {
            throw new IllegalArgumentException("Please describe the service problem you need help with.");
        }

        String lower = message.toLowerCase();
        boolean urgent = urgentRequested
            || lower.contains("urgent")
            || lower.contains("emergency")
            || lower.contains("now")
            || lower.contains("immediately")
            || lower.contains("24/7")
            || lower.contains("spark")
            || lower.contains("burst");

        String matchedCategory = detectCategory(lower);
        List<ProviderProfile> all = providerRepo.findAll();

        List<ProviderDto> topPros = all.stream()
            .sorted((a, b) -> Double.compare(
                scoreProvider(b, lower, matchedCategory, city, urgent),
                scoreProvider(a, lower, matchedCategory, city, urgent)
            ))
            .limit(3)
            .map(ProviderDto::from)
            .toList();

        String reply = null;
        String mode = "smart-matcher";

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            reply = askGemini(message, city, matchedCategory, urgent, topPros);
            if (reply != null && !reply.isBlank()) {
                mode = "gemini";
            }
        }

        if (reply == null || reply.isBlank()) {
            reply = buildSmartFallbackReply(matchedCategory, city, urgent, topPros);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("mode", mode);
        response.put("suggestedCategory", matchedCategory != null ? matchedCategory : "Home Repairs");
        response.put("urgent", urgent);
        response.put("reply", reply);
        response.put("recommendations", topPros);
        return response;
    }

    private String detectCategory(String lower) {
        String bestCat = null;
        int bestHits = 0;
        for (var entry : CATEGORY_KEYWORDS.entrySet()) {
            int hits = 0;
            for (String kw : entry.getValue()) {
                if (lower.contains(kw)) hits++;
            }
            if (hits > bestHits) {
                bestHits = hits;
                bestCat = entry.getKey();
            }
        }
        return bestCat;
    }

    private double scoreProvider(ProviderProfile p, String lower, String category, String city, boolean urgent) {
        double score = p.getAverageRating().doubleValue() * 2.0;
        if (category != null && p.getCategory().getName().equalsIgnoreCase(category)) score += 50.0;
        if (!city.isBlank() && p.getServiceCity().equalsIgnoreCase(city)) score += 25.0;
        if (p.isAvailable()) score += 10.0;
        if (urgent && p.isEmergency()) score += 20.0;
        String hay = (p.getBusinessName() + " " + p.getBio() + " " + p.getServiceArea()).toLowerCase();
        for (String token : lower.split("\\s+")) {
            if (token.length() > 3 && hay.contains(token)) score += 4.0;
        }
        return score;
    }

    @SuppressWarnings("unchecked")
    private String askGemini(String message, String city, String category, boolean urgent, List<ProviderDto> pros) {
        try {
            StringBuilder proSummary = new StringBuilder();
            for (ProviderDto p : pros) {
                proSummary.append(String.format(
                    "- %s (%s, %s, ₹%.0f/hr, Rating %.1f, Emergency=%s)%n",
                    p.name(), p.category(), p.city(), p.hourlyRate(), p.rating(), p.emergency()
                ));
            }
            String prompt = """
                You are the SERVIFY Smart Home Services Assistant.
                Customer City: %s
                Detected Category: %s
                Urgent/Emergency: %s
                Customer Issue: "%s"
                Top Matched SERVIFY Professionals:
                %s
                Reply in 2 to 3 clear, friendly sentences:
                1) Recommend the best matching category and top provider(s) listed above.
                2) Mention transparent starting pricing and 1 practical safety tip if relevant.
                Keep it concise and trustworthy.
                """.formatted(
                city.isBlank() ? "Any" : city,
                category != null ? category : "General Home Services",
                urgent,
                message,
                proSummary.toString()
            );

            Map<String, Object> reqBody = Map.of(
                "contents", List.of(Map.of(
                    "parts", List.of(Map.of("text", prompt))
                ))
            );

            Map<String, Object> res = restClient.post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + geminiApiKey)
                .body(reqBody)
                .retrieve()
                .body(Map.class);

            if (res == null) return null;
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) res.get("candidates");
            if (candidates == null || candidates.isEmpty()) return null;
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            if (parts == null || parts.isEmpty()) return null;
            return String.valueOf(parts.get(0).get("text")).trim();
        } catch (Exception ignored) {
            return null;
        }
    }

    private String buildSmartFallbackReply(String category, String city, boolean urgent, List<ProviderDto> pros) {
        String catLabel = category != null ? category : "Home Repairs";
        String cityText = city.isBlank() ? "your area" : city;
        if (pros.isEmpty()) {
            return "We recommend checking " + catLabel + " professionals in " + cityText + ".";
        }
        ProviderDto top = pros.get(0);
        String urgencyNote = urgent
            ? " Since this looks urgent, we prioritized 24/7 emergency-ready professionals—please switch off the main water valve or MCB if needed for safety."
            : "";
        return String.format(
            "Based on your description, **%s** is the best fit. Top match in %s is **%s** (★%.1f, ₹%.0f/hr).%s",
            catLabel, cityText, top.name(), top.rating(), top.hourlyRate(), urgencyNote
        );
    }
}
