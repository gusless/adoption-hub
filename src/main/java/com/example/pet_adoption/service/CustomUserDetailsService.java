package com.example.pet_adoption.service;


import com.example.pet_adoption.repository.PublisherRepository;
import org.jspecify.annotations.NullMarked;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@NullMarked
public class CustomUserDetailsService implements UserDetailsService {

    private final PublisherRepository publisherRepository;

    public CustomUserDetailsService(PublisherRepository publisherRepository) {
        this.publisherRepository = publisherRepository;
    }


    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return publisherRepository.findByEmail(email)
              .orElseThrow(() -> new UsernameNotFoundException("Publicador não encontrado com o e-mail: " + email));

    }
}
