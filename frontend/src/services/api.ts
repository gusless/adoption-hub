import axios from 'axios';
import type {
  AdoptionRequest,
  AdoptionResponse,
  AdoptionUpdateRequest,
  AuthResponse,
  InterestResponse,
  LoginRequest,
  PageResponse,
  PetRequest,
  PetResponse,
  PetVaccineRequest,
  ShelterRegisterRequest,
  UserRegisterRequest,
  VaccineResponse,
} from '../types/api';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@AdoptionHub:token');
  console.log('Requisição:', config.url);
  console.log('Token encontrado:', !!token);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data),
  registerUser: (data: UserRegisterRequest) => api.post<AuthResponse>('/auth/register/user', data),
  registerShelter: (data: ShelterRegisterRequest) =>
    api.post<AuthResponse>('/auth/register/shelter', data),
};

export const adoptionService = {
  list: (params?: Record<string, unknown>) =>
    api.get<PageResponse<AdoptionResponse>>('/adoptions', { params }),
  getById: (id: number) => api.get<AdoptionResponse>(`/adoptions/${id}`),
  create: (data: AdoptionRequest) => api.post<AdoptionResponse>('/adoptions', data),
  update: (id: number, data: AdoptionUpdateRequest) =>
    api.put<AdoptionResponse>(`/adoptions/${id}`, data),
  cancel: (id: number) => api.delete(`/adoptions/${id}`),
  expressInterest: (id: number) => api.post(`/adoptions/${id}/interests`),
  listInterests: (id: number) => api.get<InterestResponse[]>(`/adoptions/${id}/interests`),
  acceptAdopter: (adoptionId: number, adopterId: number) =>
    api.patch(`/adoptions/${adoptionId}/interests/${adopterId}/accept`),
  complete: (id: number) => api.patch(`/adoptions/${id}/complete`),
  adopterCancel: (id: number) => api.patch(`/adoptions/${id}/interests/cancel`),
};

export const petService = {
  addPet: (adoptionId: number, data: PetRequest) =>
    api.post<PetResponse>(`/adoptions/${adoptionId}/pets`, data),
  updatePet: (adoptionId: number, petId: number, data: PetRequest) =>
    api.put<PetResponse>(`/adoptions/${adoptionId}/pets/${petId}`, data),
  deletePet: (adoptionId: number, petId: number) =>
    api.delete(`/adoptions/${adoptionId}/pets/${petId}`),
  addVaccination: (adoptionId: number, petId: number, data: PetVaccineRequest) =>
    api.post(`/adoptions/${adoptionId}/pets/${petId}/vaccinations`, data),
  deleteVaccination: (adoptionId: number, petId: number, vaccineId: number) =>
    api.delete(`/adoptions/${adoptionId}/pets/${petId}/vaccinations/${vaccineId}`),
};

export const userService = {
  getMyAdoptions: () => api.get<AdoptionResponse[]>('/users/me/adoptions'),
  getUserAdoptions: (userId: number) => api.get<AdoptionResponse[]>(`/users/${userId}/adoptions`),
};

export const vaccineService = {
  list: () => api.get<VaccineResponse[]>('/vaccines'),
  create: (data: Omit<VaccineResponse, 'id'>) => api.post<VaccineResponse>('/vaccines', data),
  update: (id: number, data: Omit<VaccineResponse, 'id'>) =>
    api.put<VaccineResponse>(`/vaccines/${id}`, data),
};