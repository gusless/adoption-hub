package com.example.pet_adoption.domain.adoption;

public enum AdoptionStatus {
    UP_FOR_ADOPTION("Para adoção"),
    IN_PROGRESS("Adoção em progresso"),
    ADOPTED("Adotado"),
    CANCELED("Adoção Cancelada");

    private final String displayName;

    AdoptionStatus(String displayName){
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public boolean canTransitionTo(AdoptionStatus target) {
        return switch (this) {
            case UP_FOR_ADOPTION   -> target == IN_PROGRESS || target == CANCELED;
            case IN_PROGRESS       -> target == UP_FOR_ADOPTION || target == ADOPTED || target == CANCELED;
            case ADOPTED, CANCELED -> false;
        };
    }
}
