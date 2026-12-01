package com.example.pet_adoption.domain.adoption;

public enum InterestStatus {
    PENDING("Pedido de adoção pendente"),
    ACCEPTED("Pedido de adoção aceito"),
    REJECTED("Pedido de adoção rejeitado"),
    CANCELED("Pedido de adoção cancelado");

    private final String displayName;

    InterestStatus(String displayName){
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
