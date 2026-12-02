package com.example.pet_adoption.domain.accounts.dto;

import com.example.pet_adoption.domain.accounts.Publisher;

public record PublisherSummaryResponse(
    Long id,
    String name,
    String email,
    String phone
) {
    public PublisherSummaryResponse(Publisher publisher) {
            this(
                  publisher.getId(),
                  publisher.getDisplayName(),
                  publisher.getEmail(),
                  publisher.getPhone()
            );
        }
}
