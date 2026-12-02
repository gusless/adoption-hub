export type Role = 'ROLE_USER' | 'ROLE_SHELTER' | 'ROLE_ADMIN';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type AdoptionStatus = 'AVAILABLE' | 'IN_PROGRESS' | 'ADOPTED' | 'CANCELLED';
export type Specie = 'DOG' | 'CAT';
export type PetSex = 'MALE' | 'FEMALE';
export type CastrationStatus = 'CASTRATED' | 'FACILITATED_CASTRATION' | 'GUARANTEED_CASTRATION' | 'NOT_CASTRATED';
export type TargetSpecie = 'DOG' | 'CAT' | 'BOTH';

export interface AddressDTO {
  zipCode: string;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
  number: string;
  complement?: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserRegisterRequest {
  name: string;
  email: string;
  password: string;
  cpf: string;
  birthDate: string;
  phone: string;
  gender: Gender;
  photoUrl?: string;
  address: AddressDTO;
}

export interface ShelterRegisterRequest {
  name: string;
  email: string;
  password: string;
  cnpj: string;
  phone: string;
  photoUrls: string[];
  address: AddressDTO;
}

export interface VaccineResponse {
  id: number;
  name: string;
  targetSpecie: TargetSpecie;
}

export interface PetVaccineRequest {
  vaccineId: number;
  applicationDate: string;
  nextDoseDate?: string;
}

export interface PetVaccineResponse {
  id: number;
  vaccineName: string;
  applicationDate: string;
  nextDoseDate?: string;
}

export interface PetRequest {
  specie: Specie;
  name: string;
  weight: number;
  birthDate: string;
  estimatedBirthDate: boolean;
  sex: PetSex;
  castrationStatus: CastrationStatus;
  breed: string;
  generalCharacteristics: string[];
  specificCharacteristics: string[];
  photoUrls: string[];
  vaccinations?: PetVaccineRequest[];
}

export interface PetResponse {
  id: number;
  specie: Specie;
  name: string;
  weight: number;
  birthDate: string;
  estimatedBirthDate: boolean;
  sex: PetSex;
  castrationStatus: CastrationStatus;
  breed: string;
  generalCharacteristics: string[];
  specificCharacteristics: string[];
  photoUrls: string[];
  vaccinations: PetVaccineResponse[];
}

export interface AdoptionRequest {
  title: string;
  description: string;
  address: AddressDTO;
  pets: PetRequest[];
}

export interface AdoptionUpdateRequest {
  title: string;
  description: string;
  address: AddressDTO;
}

export interface AdoptionResponse {
  id: number;
  title: string;
  description: string;
  status: AdoptionStatus;
  createdAt: string;
  address: AddressDTO;
  publisherId: number;
  publisherName: string;
  publisherRole: Role;
  publisherPhone?: string;
  publisherPhotoUrl?: string;
  adopterId?: number;
  adopterName?: string;
  pets: PetResponse[];
}

export interface InterestResponse {
  id: number;
  userId: number;
  userName: string;
  userPhone: string;
  userEmail: string;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}