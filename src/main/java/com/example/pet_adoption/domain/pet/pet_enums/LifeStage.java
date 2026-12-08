package com.example.pet_adoption.domain.pet.pet_enums;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public enum LifeStage {
    BABY("Filhote", 0, 1),
    YOUNG_ADULT("Adulto jovem", 1, 6),
    MATURE_ADULT("Adulto Maduro", 6, 10),
    SENIOR("Idoso", 10, null);

    private final String displayName;
    private final Integer minAgeYears;
    private final Integer maxAgeYears;

    LifeStage(String displayName, Integer minAgeYears, Integer maxAgeYears) {
        this.displayName = displayName;
        this.minAgeYears = minAgeYears;
        this.maxAgeYears = maxAgeYears;
    }

    public String getDisplayName() {
        return displayName;
    }

    public Integer getMinAgeYears() {
        return minAgeYears;
    }

    public Integer getMaxAgeYears() {
        return maxAgeYears;
    }
}

