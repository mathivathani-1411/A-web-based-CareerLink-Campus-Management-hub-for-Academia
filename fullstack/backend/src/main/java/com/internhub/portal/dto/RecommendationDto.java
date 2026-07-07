package com.internhub.portal.dto;

import java.util.List;

public record RecommendationDto(
    String id,
    String title,
    String subtitle,
    String type,
    double matchScore,
    List<String> matchedSkills,
    String eligibleYear,
    String link
) {}
