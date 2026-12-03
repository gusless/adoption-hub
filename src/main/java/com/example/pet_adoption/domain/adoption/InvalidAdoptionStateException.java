package com.example.pet_adoption.domain.adoption;

public class InvalidAdoptionStateException extends RuntimeException {
    public InvalidAdoptionStateException(String message) { super(message); }
}