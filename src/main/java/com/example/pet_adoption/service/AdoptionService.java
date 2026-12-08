package com.example.pet_adoption.service;

import com.example.pet_adoption.domain.accounts.Publisher;
import com.example.pet_adoption.domain.accounts.User;
import com.example.pet_adoption.domain.address.Address;
import com.example.pet_adoption.domain.adoption.*;
import com.example.pet_adoption.domain.adoption.dto.*;
import com.example.pet_adoption.domain.pet.Cat;
import com.example.pet_adoption.domain.pet.Dog;
import com.example.pet_adoption.domain.pet.Pet;
import com.example.pet_adoption.domain.pet.dto.*;
import com.example.pet_adoption.domain.vaccine.PetVaccine;
import com.example.pet_adoption.domain.vaccine.Vaccine;
import com.example.pet_adoption.domain.vaccine.dto.PetVaccineRequest;
import com.example.pet_adoption.domain.vaccine.dto.PetVaccineResponse;
import com.example.pet_adoption.domain.vaccine.dto.VaccineRequest;
import com.example.pet_adoption.repository.*;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdoptionService {

    private final AdoptionRepository adoptionRepository;
    private final PublisherRepository publisherRepository;
    private final VaccineRepository vaccineRepository;
    private final PetVaccineService vaccinationService;
    private final PetRepository petRepository;
    private final AdoptionPetRepository adoptionPetRepository;
    private final PetVaccineRepository petVaccineRepository;
    private final AdoptionInterestRepository interestRepository;

    public AdoptionService(
            AdoptionRepository adoptionRepository,
            PublisherRepository publisherRepository,
            VaccineRepository vaccineRepository,
            PetVaccineService vaccinationService,
            PetRepository petRepository,
            AdoptionPetRepository adoptionPetRepository, PetVaccineRepository petVaccineRepository, AdoptionInterestRepository interestRepository) {
        this.adoptionRepository = adoptionRepository;
        this.publisherRepository = publisherRepository;
        this.vaccineRepository = vaccineRepository;
        this.vaccinationService = vaccinationService;
        this.petRepository = petRepository;
        this.adoptionPetRepository = adoptionPetRepository;
        this.petVaccineRepository = petVaccineRepository;
        this.interestRepository = interestRepository;
    }

    @Transactional
    public AdoptionResponse create(
            @Valid AdoptionRequest newAdoption, Long id) {
        Publisher publisher = publisherRepository.getReferenceById(id);

        Map<Long, Vaccine> vaccinesById = loadVaccines(newAdoption.pets());

        Adoption adoption = new Adoption(
                newAdoption.title(),
                publisher,
                newAdoption.description(),
                new Address(newAdoption.address())
        );

        for (PetRequest petReq : newAdoption.pets()) {
            Pet pet = buildPets(petReq, vaccinesById);
            adoption.addPet(pet);
        }

        Adoption saved = adoptionRepository.save(adoption);
        return new AdoptionResponse(saved);

    }

    private Map<Long, Vaccine> loadVaccines(
            Set<PetRequest> pets) {
        List<Long> vaccineIds = pets.stream()
                .filter(p -> p.vaccinations() != null)
                .flatMap(p -> p.vaccinations().stream())
                .map(PetVaccineRequest::vaccineId)
                .distinct()
                .toList();
        if (vaccineIds.isEmpty()) {
            return Map.of();
        }
        return vaccineRepository.findAllById(vaccineIds).stream()
                .collect(Collectors.toMap(Vaccine::getId, Function.identity()));
    }

    private Pet buildPets(PetRequest petRequest, Map<Long, Vaccine> vaccinesById) {
        Pet pet = switch (petRequest) {
            case CatRequest catReq -> new Cat(catReq);
            case DogRequest dogReq -> new Dog(dogReq);
        };

        if (petRequest.vaccinations() != null) {
            for (PetVaccineRequest vacRec : petRequest.vaccinations()) {
                Long vacId = vacRec.vaccineId();
                Vaccine vaccine = vaccinesById.get(vacId);
                if (vaccine == null) {
                    throw new EntityNotFoundException("Vacina não encontrada com ID " + vacId);
                }
                pet.addVaccination(vaccine, vacRec.appliedAt(), vacRec.nextDoseAt());
            }
        }

        return pet;

    }

    @Transactional(readOnly = true)
    public Page<AdoptionResponse> findAll(AdoptionFilter filter, Pageable pageable) {
        Specification<Adoption> spec = AdoptionSpecification.withFilter(filter);
        return adoptionRepository.findAll(spec, pageable)
                .map(AdoptionResponse::new);
    }

    @Transactional
    public PetResponse addPet(
            Long adoptionId,
            @Valid PetRequest newPet,
            Publisher publisher
    ) {
        Adoption adoption = adoptionRepository.findById(adoptionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));


        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUp(adoption);

        Pet pet = newPet.toEntity();
        vaccinationService.attachVaccinations(pet, newPet.vaccinations());

        adoption.addPet(pet);

        adoptionRepository.flush();
        return PetResponse.fromEntity(pet);
    }


    @Transactional
    public AdoptionResponse update(
            Long id,
            @Valid AdoptionUpdateRequest request,
            Publisher publisher) {

        Adoption adoption = adoptionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUp(adoption);

        adoption.update(
                request.title(),
                request.description(),
                new Address(request.address())
        );

        return new AdoptionResponse(adoption);
    }

    @Transactional
    public void cancel(Long id, Publisher publisher) {
        Adoption adoption = findAdoption(id);
        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUpOrInProcess(adoption);

        interestRepository.findByAdoptionIdAndStatus(id, InterestStatus.PENDING)
                .forEach(AdoptionInterest::reject);
        interestRepository.findByAdoptionIdAndStatus(id, InterestStatus.ACCEPTED)
                .forEach(AdoptionInterest::cancel);

        adoption.cancel();
    }

    @Transactional(readOnly = true)
    public List<MyAdoptionRequestResponse> findMyAdoptionRequests(User user) {
        return interestRepository.findByAdopterId(user.getId())
                .stream()
                .map(interest -> new MyAdoptionRequestResponse(
                        interest.getId(),
                        interest.getStatus().name(),
                        new AdoptionResponse(interest.getAdoption())
                ))
                .toList();
    }

    @Transactional
    public PetResponse updateAPet(Long adoptionId, Long petId, PetUpdateRequest request, Publisher publisher) {
        Adoption adoption = adoptionRepository.findById(adoptionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUp(adoption);

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPetBelongsAdoption(pet, adoption);

        switch (request) {
            case CatUpdateRequest catReq when pet instanceof Cat cat -> cat.update(
                    catReq.name(), catReq.description(), catReq.weight(),
                    catReq.birth(), catReq.estimatedBirth(), catReq.genre(),
                    catReq.castration(), catReq.generalTraits(), catReq.photoUrls(),
                    catReq.breed(), catReq.catTraits()
            );
            case DogUpdateRequest dogReq when pet instanceof Dog dog -> dog.update(
                    dogReq.name(), dogReq.description(), dogReq.weight(),
                    dogReq.birth(), dogReq.estimatedBirth(), dogReq.genre(),
                    dogReq.castration(), dogReq.generalTraits(), dogReq.photoUrls(),
                    dogReq.breed(), dogReq.dogTraits()
            );
            default -> throw new IllegalStateException("O tipo de atualização não corresponde à espécie do pet.");
        }
        ;

        return PetResponse.fromEntity(pet);
    }

    @Transactional
    public void deactivate(Long adoptionId, Long petId, Publisher publisher) {
        Adoption adoption = adoptionRepository.findById(adoptionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUp(adoption);

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPetBelongsAdoption(pet, adoption);

        pet.deactivate();
    }

    @Transactional
    public PetVaccineResponse addVaccination(
            Long adoptionId, Long petId,
            @Valid PetVaccineRequest request, Publisher publisher) {

        Adoption adoption = adoptionRepository.findById(adoptionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUpOrInProcess(adoption);

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPetBelongsAdoption(pet, adoption);

        Vaccine vaccine = vaccineRepository.findById(request.vaccineId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        pet.addVaccination(vaccine, request.appliedAt(), request.nextDoseAt());

        PetVaccine vaccination = new PetVaccine(pet, vaccine, request.appliedAt(), request.nextDoseAt());

        return new PetVaccineResponse(vaccination);
    }

    @Transactional
    public void removeVaccination(Long adoptionId, Long petId, Long vaccinationId, Publisher publisher) {
        Adoption adoption = adoptionRepository.findById(adoptionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUp(adoption);

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyPetBelongsAdoption(pet, adoption);

        PetVaccine vaccination = petVaccineRepository.findById(vaccinationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        this.verifyVaccinationBelongsPet(pet, vaccination);

        pet.removeVaccination(vaccination);
    }

    @Transactional
    public void requestAdoption(Long adoptionId, User adopter) {
        Adoption adoption = findAdoption(adoptionId);
        this.verifyAdoptionStatusIsUp(adoption);

        if (adoption.getPublisher().getId().equals(adopter.getId())) {
            throw new AccessDeniedException("Você não pode adotar um pet que você mesmo publicou");
        }
        if (interestRepository.existsByAdoptionIdAndAdopterIdAndStatus(adoptionId, adopter.getId(), InterestStatus.PENDING)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Você já manifestou interesse nessa adoção");
        }

        interestRepository.save(new AdoptionInterest(adoption, adopter));
    }

    @Transactional(readOnly = true)
    public List<InterestResponse> listPendingInterests(Long adoptionId, Publisher publisher) {
        Adoption adoption = findAdoption(adoptionId);
        this.verifyPublisher(adoption, publisher);

        return interestRepository.findByAdoptionIdAndStatus(adoptionId, InterestStatus.PENDING)
                .stream()
                .map(InterestResponse::new)
                .toList();
    }

    @Transactional
    public AdoptionResponse acceptInterest(Long adoptionId, Long interestId, Publisher publisher) {
        Adoption adoption = findAdoption(adoptionId);
        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsUp(adoption);

        AdoptionInterest interest = interestRepository.findById(interestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        if (!interest.getAdoption().getId().equals(adoptionId) || interest.getStatus() != InterestStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        interest.accept();
        adoption.startProgress(interest.getAdopter());

        interestRepository.findByAdoptionIdAndStatus(adoptionId, InterestStatus.PENDING)
                .forEach(AdoptionInterest::reject);

        return new AdoptionResponse(adoption);
    }

    @Transactional
    public void rejectInterest(Long adoptionId, Long interestId, Publisher publisher) {
        Adoption adoption = adoptionRepository.findById(adoptionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Anúncio não encontrado."
                ));

        verifyPublisher(adoption, publisher);

        AdoptionInterest interest = interestRepository.findById(interestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Interesse não encontrado."
                ));

        if (!interest.getAdoption().getId().equals(adoptionId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Interesse não pertence a este anúncio."
            );
        }

        if (interest.getStatus() != InterestStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Este interesse não está aguardando resposta."
            );
        }

        interest.reject();
    }

    @Transactional
    public void cancelByAdopter(Long adoptionId, User adopter) {

        Adoption adoption = findAdoption(adoptionId);

        List<AdoptionInterest> interests = interestRepository
                .findByAdoptionIdAndAdopterId(adoptionId, adopter.getId());

        AdoptionInterest interest = interests.stream()
                .filter(i ->
                        i.getStatus() == InterestStatus.PENDING ||
                                i.getStatus() == InterestStatus.ACCEPTED
                )
                .max((a, b) -> a.getId().compareTo(b.getId()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Interesse ativo não encontrado"
                ));

        if (interest.getStatus() == InterestStatus.ACCEPTED) {

            if (adoption.getStatus() != AdoptionStatus.IN_PROGRESS) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "A adoção não está em andamento"
                );
            }

            interest.cancel();
            adoption.backToAvailable();

            return;
        }

        interest.cancel();
    }

    @Transactional
    public AdoptionResponse complete(Long adoptionId, Publisher publisher) {
        Adoption adoption = findAdoption(adoptionId);
        this.verifyPublisher(adoption, publisher);
        this.verifyAdoptionStatusIsInProgress(adoption);

        adoption.complete();
        return new AdoptionResponse(adoption);
    }

    @Transactional(readOnly = true)
    public PagedModel<AdoptionResponse> findByPublisher(Publisher publisher, AdoptionStatus status, Pageable pageable) {
        Specification<Adoption> spec = AdoptionSpecification.belongsToPublisher(publisher.getId())
                .and(AdoptionSpecification.hasStatus(status));
        Page<AdoptionResponse> page = adoptionRepository.findAll(spec, pageable)
                .map(AdoptionResponse::new);
        return new PagedModel<>(page);
    }

    private void verifyAdoptionStatusIsUp(Adoption adoption) {
        if (adoption.getStatus() != AdoptionStatus.UP_FOR_ADOPTION) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    private void verifyAdoptionStatusIsUpOrInProcess(Adoption adoption) {
        if (adoption.getStatus() != AdoptionStatus.UP_FOR_ADOPTION
                && adoption.getStatus() != AdoptionStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    private void verifyPublisher(Adoption adoption, Publisher publisher) throws AccessDeniedException {
        if (!publisher.getId().equals(adoption.getPublisher().getId())) {
            throw new AccessDeniedException("Usuário inválido para adicionar pet");
        }
    }

    private void verifyPetBelongsAdoption(Pet pet, Adoption adoption) {
        if (!adoptionPetRepository.existsByAdoptionIdAndPetId(adoption.getId(), pet.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
    }

    private void verifyVaccinationBelongsPet(Pet pet, PetVaccine vaccination) {
        if (!adoptionPetRepository.existsByIdAndPetId(vaccination.getId(), pet.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
    }

    private Adoption findAdoption(Long id) {
        return adoptionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private void verifyAdoptionStatusIsInProgress(Adoption adoption) {
        if (adoption.getStatus() != AdoptionStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }
}
