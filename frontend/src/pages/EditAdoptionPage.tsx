import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, vaccineService } from '../services/api';
import type {
  CastrationStatus,
  PetSex,
  Specie,
  VaccineResponse,
} from '../types/api';

import {
  CAT_BREEDS,
  CAT_TRAITS_OPTIONS,
  DOG_BREEDS,
  DOG_TRAITS_OPTIONS,
  GENERAL_TRAITS_OPTIONS,
  getBreedLabel,
  resolveEnumList,
  resolveEnumValue,
} from '../constants/petOptions';

const UF_OPTIONS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
  'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
  'SP', 'SE', 'TO',
];

interface PetVaccineRecord {
  id: number;
  vaccineName?: string;
  vaccine?: { id: number; name: string };
  appliedAt?: string;
  nextDoseAt?: string;
  applicationDate?: string;
  nextDoseDate?: string;
}

interface EditablePet {
  id?: number;
  localKey: string;
  petType: Specie;
  name: string;
  description: string;
  weight: string;
  birth: string;
  estimatedBirth: boolean;
  adopted: boolean;
  genre: PetSex;
  castration: CastrationStatus;
  breed: string;
  generalTraits: string[];
  specificTraits: string[];
  photoUrls: string[];
  vaccinations: PetVaccineRecord[];
  expanded: boolean;
  newVaccineId: string;
  newApplicationDate: string;
  newNextDoseDate: string;
}

const FALLBACK_PET_IMG =
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=300&q=80';

function formatDateBr(iso?: string): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('T')[0].split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

export default function EditAdoptionPage() {
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string>('FOR_ADOPTION');
  const [availableVaccines, setAvailableVaccines] = useState<VaccineResponse[]>([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cep, setCep] = useState('');
  const [stateUf, setStateUf] = useState('RN');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [traitSearchByPet, setTraitSearchByPet] = useState<Record<string, string>>({});

  const [pets, setPets] = useState<EditablePet[]>([]);

  const [savingGeneral, setSavingGeneral] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchAdoptionData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [adRes, vacRes] = await Promise.all([
        api.get(`/adoptions/${id}`),
        vaccineService.list().catch(() => ({ data: [] })),
      ]);

      const vacRaw = (vacRes as any).data;
      const vacList: VaccineResponse[] = Array.isArray(vacRaw)
          ? vacRaw
          : vacRaw?.content || [];
      setAvailableVaccines(vacList);

      const ad = adRes.data;
      setStatus(ad.status || 'FOR_ADOPTION');
      setTitle(ad.title || '');
      setDescription(ad.description || '');
      setCep(ad.address?.cep || ad.address?.zipCode || '');
      setStateUf(ad.address?.state || 'RN');
      setCity(ad.address?.city || '');
      setNeighborhood(ad.address?.neighborhood || '');
      setStreet(ad.address?.street || '');
      setNumber(ad.address?.number || '');
      setComplement(ad.address?.complement || '');

      const mappedPets: EditablePet[] = (ad.pets || []).map((p: any, idx: number) => {
        const specie: Specie =
            p.petType || (Array.isArray(p.catTraits) ? 'CAT' : 'DOG');
        const rawSpecific =
            specie === 'DOG'
                ? p.dogTraits || p.specificTraits || []
                : p.catTraits || p.specificTraits || [];

        const breedOptions = specie === 'DOG' ? DOG_BREEDS : CAT_BREEDS;
        const specificOptions = specie === 'DOG' ? DOG_TRAITS_OPTIONS : CAT_TRAITS_OPTIONS;

        return {
          id: p.id,
          localKey: `pet-${p.id ?? idx}`,
          petType: specie,
          name: p.name || '',
          description: p.description || '',
          weight: p.weight != null ? String(p.weight) : '',
          birth: p.birth ? String(p.birth).split('T')[0] : '',
          estimatedBirth: Boolean(p.estimatedBirth),
          adopted: Boolean(p.adopted),
          genre: p.genre || 'MALE',
          castration: p.castration || 'CASTRATED',
          breed: resolveEnumValue(p.breed, breedOptions, 'SRD'),
          generalTraits: resolveEnumList(p.generalTraits, GENERAL_TRAITS_OPTIONS),
          specificTraits: resolveEnumList(rawSpecific, specificOptions),
          photoUrls:
              Array.isArray(p.photoUrls) && p.photoUrls.length > 0
                  ? p.photoUrls
                  : [''],
          vaccinations: Array.isArray(p.vaccinations) ? p.vaccinations : [],
          expanded: idx === 0,
          newVaccineId: vacList[0]?.id ? String(vacList[0].id) : '',
          newApplicationDate: '',
          newNextDoseDate: '',
        };
      });

      setPets(mappedPets);
    } catch (err: any) {
      setErrorMsg(
          err?.response?.data?.message || 'Não foi possível carregar os dados do anúncio.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAdoptionData();
  }, [fetchAdoptionData]);

  const updatePetField = (localKey: string, updater: (p: EditablePet) => EditablePet) => {
    setPets((prev) => prev.map((p) => (p.localKey === localKey ? updater(p) : p)));
  };

  const togglePetTrait = (
      localKey: string,
      field: 'generalTraits' | 'specificTraits',
      value: string
  ) => {
    updatePetField(localKey, (pet) => {
      const exists = pet[field].includes(value);
      return {
        ...pet,
        [field]: exists
            ? pet[field].filter((t) => t !== value)
            : [...pet[field], value],
      };
    });
  };

  const handleSaveGeneral = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSavingGeneral(true);
    try {
      await api.put(`/adoptions/${id}`, {
        title: title.trim(),
        description: description.trim(),
        address: {
          cep: cep.replace(/\D/g, ''),
          state: stateUf,
          city: city.trim(),
          neighborhood: neighborhood.trim(),
          street: street.trim(),
          number: number.trim(),
          ...(complement.trim() ? { complement: complement.trim() } : {}),
        },
      });
      setSuccessMsg('Informações gerais e endereço do anúncio atualizados!');
    } catch (err: any) {
      const data = err?.response?.data;
      if (Array.isArray(data?.errors) && data.errors.length > 0) {
        setErrorMsg(data.errors.map((er: any) => er.message || er.defaultMessage).join(' | '));
      } else {
        setErrorMsg(data?.message || 'Erro ao salvar alterações do anúncio.');
      }
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleAddNewPetCard = () => {
    const newKey = `new-${Date.now()}`;
    setPets((prev) => [
      ...prev.map((p) => ({ ...p, expanded: false })),
      {
        localKey: newKey,
        petType: 'DOG',
        name: '',
        description: description.trim(),
        weight: '',
        birth: '',
        estimatedBirth: false,
        adopted: false,
        genre: 'MALE',
        castration: 'CASTRATED',
        breed: 'SRD',
        generalTraits: ['PLAYFUL', 'AFFECTIONATE', 'FRIENDLY'],
        specificTraits: [],
        photoUrls: [''],
        vaccinations: [],
        expanded: true,
        newVaccineId: availableVaccines[0]?.id ? String(availableVaccines[0].id) : '',
        newApplicationDate: '',
        newNextDoseDate: '',
      },
    ]);
  };

  const handleSavePet = async (pet: EditablePet) => {
    if (!id) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const validPhotos = pet.photoUrls.map((u) => u.trim()).filter(Boolean);
    if (!pet.name.trim() || !Number(pet.weight) || !pet.birth) {
      setErrorMsg('Preencha nome, peso e data de nascimento do pet.');
      return;
    }
    if (pet.generalTraits.length < 3) {
      setErrorMsg('Selecione pelo menos 3 características gerais.');
      return;
    }
    if (validPhotos.length === 0) {
      setErrorMsg('Informe pelo menos 1 URL de foto válida para o pet.');
      return;
    }

    const basePayload = {
      petType: pet.petType,
      name: pet.name.trim(),
      description: pet.description.trim() || description.trim(),
      weight: Number(pet.weight),
      birth: pet.birth,
      estimatedBirth: Boolean(pet.estimatedBirth),
      adopted: Boolean(pet.adopted),
      breed: pet.breed,
      genre: pet.genre,
      castration: pet.castration,
      generalTraits: pet.generalTraits,
      photoUrls: validPhotos,
      ...(pet.petType === 'DOG'
          ? { dogTraits: pet.specificTraits }
          : { catTraits: pet.specificTraits }),
    };

    setBusyKey(pet.localKey);
    try {
      if (pet.id) {
        await api.put(`/adoptions/${id}/pets/${pet.id}`, basePayload);
        setSuccessMsg(`Dados de ${pet.name} atualizados com sucesso!`);
      } else {
        await api.post(`/adoptions/${id}/pets`, {
          ...basePayload,
          vaccinations: [],
        });
        setSuccessMsg(`${pet.name} adicionado ao anúncio!`);
      }
      await fetchAdoptionData();
    } catch (err: any) {
      const data = err?.response?.data;
      if (Array.isArray(data?.errors) && data.errors.length > 0) {
        setErrorMsg(data.errors.map((er: any) => er.message || er.defaultMessage).join(' | '));
      } else {
        setErrorMsg(data?.message || 'Não foi possível salvar os dados do pet.');
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemovePet = async (pet: EditablePet) => {
    if (!pet.id) {
      setPets((prev) => prev.filter((p) => p.localKey !== pet.localKey));
      return;
    }
    if (pets.length <= 1) {
      setErrorMsg('O anúncio precisa manter pelo menos 1 pet cadastrado.');
      return;
    }
    if (!window.confirm(`Remover "${pet.name}" deste anúncio?`)) return;

    setBusyKey(pet.localKey);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.delete(`/adoptions/${id}/pets/${pet.id}`);
      setSuccessMsg(`${pet.name} foi removido do anúncio.`);
      await fetchAdoptionData();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Não foi possível remover o pet.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddVaccination = async (pet: EditablePet) => {
    if (!id || !pet.id) {
      setErrorMsg('Salve os dados básicos do novo pet antes de registrar vacinas.');
      return;
    }
    if (!pet.newVaccineId || !pet.newApplicationDate) {
      setErrorMsg('Selecione a vacina e a data de aplicação.');
      return;
    }

    setBusyKey(`vac-add-${pet.id}`);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.post(`/adoptions/${id}/pets/${pet.id}/vaccinations`, {
        vaccineId: Number(pet.newVaccineId),
        appliedAt: pet.newApplicationDate,
        ...(pet.newNextDoseDate ? { nextDoseAt: pet.newNextDoseDate } : {}),
      });
      setSuccessMsg('Vacina registrada na carteira do pet!');
      await fetchAdoptionData();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Não foi possível adicionar a vacina.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveVaccination = async (pet: EditablePet, vaccinationId: number) => {
    if (!id || !pet.id) return;
    setBusyKey(`vac-del-${vaccinationId}`);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.delete(`/adoptions/${id}/pets/${pet.id}/vaccinations/${vaccinationId}`);
      setSuccessMsg('Vacina removida da carteira do pet.');
      await fetchAdoptionData();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Não foi possível remover a vacina.');
    } finally {
      setBusyKey(null);
    }
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-canvas-bg flex items-center justify-center text-sm text-light-on-surface-variant">
          Carregando dados para edição...
        </div>
    );
  }

  return (
      <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
        <header className="sticky top-0 z-40 bg-card-surface border-b border-subtle-border shadow-sm">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-[72px] flex items-center justify-between gap-4">
            <Link
                to="/my-adoptions"
                className="inline-flex items-center gap-2 text-light-on-surface-variant hover:text-light-on-surface transition-colors rounded px-1"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              <span className="text-sm font-semibold">Meus Anúncios</span>
            </Link>

            <Link to="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded bg-terracotta-orange text-on-terracotta flex items-center justify-center shadow-sm">
              <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
              >
                pets
              </span>
            </span>
              <span className="font-headline text-base font-bold text-light-on-surface">
              Adoption Hub
            </span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-shelter-indigo-tint text-shelter-indigo text-xs font-semibold">
            <span className="material-symbols-outlined text-[15px]">edit_note</span>
            Modo de Edição
          </span>
          </div>
        </header>

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
          <nav
              aria-label="Navegação estrutural"
              className="flex flex-wrap items-center gap-1.5 text-xs text-light-on-surface-variant"
          >
            <Link to="/my-adoptions" className="text-shelter-indigo hover:underline font-medium">
              Meus Anúncios
            </Link>
            <span className="material-symbols-outlined text-[16px] text-light-outline">
            chevron_right
          </span>
            <span className="text-light-on-surface font-medium truncate">
            Editar: {title || `Anúncio #${id}`}
          </span>
          </nav>

          {errorMsg && (
              <div className="p-4 rounded-xl bg-status-cancelled-bg border border-status-cancelled/30 text-status-cancelled-text text-sm font-medium">
                {errorMsg}
              </div>
          )}
          {successMsg && (
              <div className="p-4 rounded-xl bg-status-available-bg border border-status-available/30 text-status-available-text text-sm font-medium">
                {successMsg}
              </div>
          )}

          <section className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle-border pb-3">
              <h1 className="font-headline text-xl font-bold text-light-on-surface">
                Dados Gerais do Anúncio e Endereço
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-available-bg text-status-available-text text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-status-available" />
                {status === 'FOR_ADOPTION' ? 'Para adoção' : status}
            </span>
            </div>

            <form className="flex flex-col gap-6" onSubmit={handleSaveGeneral}>
              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-light-on-surface">
                  Título do anúncio
                </span>
                  <span className="font-mono text-xs text-light-outline tabular-nums">
                  {title.length}/100
                </span>
                </div>
                <input
                    type="text"
                    maxLength={100}
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-light-on-surface">
                  Descrição detalhada
                </span>
                  <span className="font-mono text-xs text-light-outline tabular-nums">
                  {description.length}/2000
                </span>
                </div>
                <textarea
                    rows={4}
                    maxLength={2000}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-4 pt-3 border-t border-subtle-border">
                <h2 className="font-title text-base font-bold text-light-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[20px] text-shelter-indigo">
                  location_on
                </span>
                  Endereço de retirada / visita
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">CEP</span>
                    <input
                        type="text"
                        required
                        value={cep}
                        onChange={(e) => setCep(e.target.value)}
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Estado (UF)</span>
                    <select
                        value={stateUf}
                        onChange={(e) => setStateUf(e.target.value)}
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    >
                      {UF_OPTIONS.map((uf) => (
                          <option key={uf} value={uf}>
                            {uf}
                          </option>
                      ))}
                    </select>
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Cidade</span>
                    <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-3 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Bairro</span>
                    <input
                        type="text"
                        required
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-3 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Rua</span>
                    <input
                        type="text"
                        required
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Número</span>
                    <input
                        type="text"
                        required
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-4 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Complemento</span>
                    <input
                        type="text"
                        value={complement}
                        onChange={(e) => setComplement(e.target.value)}
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                    type="submit"
                    disabled={savingGeneral}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>{savingGeneral ? 'Salvando...' : 'Salvar Alterações do Anúncio'}</span>
                </button>
              </div>
            </form>
          </section>

          <section className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="font-headline text-xl font-bold text-light-on-surface">
                Pets do Anúncio ({pets.length})
              </h2>
              <button
                  type="button"
                  onClick={handleAddNewPetCard}
                  className="self-start sm:self-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-terracotta-orange bg-card-surface hover:bg-terracotta-tint text-on-terracotta text-sm font-semibold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Adicionar Novo Pet</span>
              </button>
            </div>

            {pets.map((pet) => {
              const breedOptions = pet.petType === 'DOG' ? DOG_BREEDS : CAT_BREEDS;
              const specificOptions =
                  pet.petType === 'DOG' ? DOG_TRAITS_OPTIONS : CAT_TRAITS_OPTIONS;
              const filteredVaccines = availableVaccines.filter(
                  (v) =>
                      !v.targetSpecie ||
                      v.targetSpecie === 'BOTH' ||
                      v.targetSpecie === pet.petType
              );
              const coverImg = pet.photoUrls[0]?.trim() || FALLBACK_PET_IMG;

              return (
                  <article
                      key={pet.localKey}
                      className="bg-card-surface border border-subtle-border rounded-xl shadow-sm overflow-hidden"
                  >
                    <div className="p-4 sm:p-6 bg-canvas-bg border-b border-subtle-border flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <img
                            src={coverImg}
                            alt={pet.name || 'Novo pet'}
                            className="w-16 h-12 rounded-lg object-cover border border-subtle-border shrink-0 bg-card-surface"
                        />
                        <div className="flex flex-col">
                          <h3 className="font-title text-lg font-bold text-light-on-surface">
                            {pet.name.trim() || 'Novo Pet (não salvo)'}
                          </h3>
                          <p className="text-xs text-light-on-surface-variant">
                            {pet.petType === 'DOG' ? 'Cachorro' : 'Gato'} • {getBreedLabel(pet.breed, pet.petType)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                updatePetField(pet.localKey, (p) => ({
                                  ...p,
                                  expanded: !p.expanded,
                                }))
                            }
                            aria-expanded={pet.expanded}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-light-on-surface text-xs font-semibold transition-colors cursor-pointer"
                        >
                      <span className="material-symbols-outlined text-[18px]">
                        {pet.expanded ? 'expand_less' : 'edit'}
                      </span>
                          <span>{pet.expanded ? 'Recolher' : 'Editar Dados'}</span>
                        </button>

                        <button
                            type="button"
                            disabled={busyKey === pet.localKey}
                            onClick={() => handleRemovePet(pet)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-status-cancelled-bg hover:border-status-cancelled text-status-cancelled-text text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                          <span className="hidden sm:inline">Remover Pet</span>
                        </button>
                      </div>
                    </div>

                    {pet.expanded && (
                        <div className="p-6 sm:p-8 flex flex-col gap-6">
                          {!pet.id && (
                              <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        updatePetField(pet.localKey, (p) => ({
                                          ...p,
                                          petType: 'DOG',
                                          breed: 'SRD',
                                          specificTraits: [],
                                        }))
                                    }
                                    className={`p-3 rounded-lg border text-sm font-semibold cursor-pointer ${
                                        pet.petType === 'DOG'
                                            ? 'border-terracotta-orange bg-terracotta-tint/60 text-light-on-surface'
                                            : 'border-subtle-border text-light-on-surface-variant'
                                    }`}
                                >
                                  Cachorro
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        updatePetField(pet.localKey, (p) => ({
                                          ...p,
                                          petType: 'CAT',
                                          breed: 'SRD',
                                          specificTraits: [],
                                        }))
                                    }
                                    className={`p-3 rounded-lg border text-sm font-semibold cursor-pointer ${
                                        pet.petType === 'CAT'
                                            ? 'border-shelter-indigo bg-shelter-indigo-tint/60 text-light-on-surface'
                                            : 'border-subtle-border text-light-on-surface-variant'
                                    }`}
                                >
                                  Gato
                                </button>
                              </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                            <label className="sm:col-span-3 flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">
                          Nome do pet
                        </span>
                              <input
                                  type="text"
                                  maxLength={30}
                                  value={pet.name}
                                  onChange={(e) =>
                                      updatePetField(pet.localKey, (p) => ({
                                        ...p,
                                        name: e.target.value,
                                      }))
                                  }
                                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                              />
                            </label>

                            <label className="sm:col-span-3 flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">
                          Peso (kg)
                        </span>
                              <input
                                  type="number"
                                  step="0.1"
                                  value={pet.weight}
                                  onChange={(e) =>
                                      updatePetField(pet.localKey, (p) => ({
                                        ...p,
                                        weight: e.target.value,
                                      }))
                                  }
                                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                              />
                            </label>

                            <div className="sm:col-span-3 flex flex-col gap-1.5">
                              <label className="flex flex-col gap-1.5">
                          <span className="text-xs font-semibold text-light-on-surface">
                            Data de nascimento
                          </span>
                                <input
                                    type="date"
                                    value={pet.birth}
                                    onChange={(e) =>
                                        updatePetField(pet.localKey, (p) => ({
                                          ...p,
                                          birth: e.target.value,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                                />
                              </label>
                              <label className="inline-flex items-center gap-2 cursor-pointer mt-1">
                                <input
                                    type="checkbox"
                                    checked={pet.estimatedBirth}
                                    onChange={(e) =>
                                        updatePetField(pet.localKey, (p) => ({
                                          ...p,
                                          estimatedBirth: e.target.checked,
                                        }))
                                    }
                                    className="rounded text-terracotta-orange focus:ring-terracotta-orange border-subtle-border"
                                />
                                <span className="text-xs text-light-on-surface-variant">
                            Data estimada
                          </span>
                              </label>
                            </div>

                            <label className="sm:col-span-3 flex flex-col gap-1.5">
                              <span className="text-xs font-semibold text-light-on-surface">Sexo</span>
                              <select
                                  value={pet.genre}
                                  onChange={(e) =>
                                      updatePetField(pet.localKey, (p) => ({
                                        ...p,
                                        genre: e.target.value as PetSex,
                                      }))
                                  }
                                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                              >
                                <option value="FEMALE">Fêmea</option>
                                <option value="MALE">Macho</option>
                              </select>
                            </label>

                            <label className="sm:col-span-3 flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">
                          Status de Castração
                        </span>
                              <select
                                  value={pet.castration}
                                  onChange={(e) =>
                                      updatePetField(pet.localKey, (p) => ({
                                        ...p,
                                        castration: e.target.value as CastrationStatus,
                                      }))
                                  }
                                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                              >
                                <option value="CASTRATED">Castrado</option>
                                <option value="ACCESSIBLE">Castração facilitada</option>
                                <option value="GUARANTEED">Castração garantida</option>
                                <option value="NONE">Não castrado</option>
                              </select>
                            </label>

                            <label className="sm:col-span-3 flex flex-col gap-1.5">
                              <span className="text-xs font-semibold text-light-on-surface">Raça</span>
                              <select
                                  value={pet.breed}
                                  onChange={(e) =>
                                      updatePetField(pet.localKey, (p) => ({
                                        ...p,
                                        breed: e.target.value,
                                      }))
                                  }
                                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                              >
                                {breedOptions.map((b) => (
                                    <option key={b.value} value={b.value}>
                                      {b.label}
                                    </option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <div className="flex flex-col gap-2.5 pt-3 border-t border-subtle-border">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-light-on-surface">
                          Características Gerais (mín. 3)
                        </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-status-progress-bg text-status-progress-text text-[11px] font-semibold">
                          Selecionadas: {pet.generalTraits.length}
                        </span>
                            </div>

                            <input
                                type="text"
                                value={traitSearchByPet[pet.localKey] || ''}
                                onChange={(e) =>
                                    setTraitSearchByPet((prev) => ({
                                      ...prev,
                                      [pet.localKey]: e.target.value,
                                    }))
                                }
                                placeholder="Filtrar características (ex: carinhoso, apartamento, crianças, porte)..."
                                className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2 text-xs text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                            />

                            <div className="max-h-56 overflow-y-auto p-3 rounded-lg border border-subtle-border bg-canvas-bg flex flex-wrap gap-2">
                              {(() => {
                                const query = (traitSearchByPet[pet.localKey] || '')
                                    .trim()
                                    .toLowerCase()
                                    .normalize('NFD')
                                    .replace(/[\u0300-\u036f]/g, '');

                                const filtered = GENERAL_TRAITS_OPTIONS.filter((trait) =>
                                    trait.label
                                        .toLowerCase()
                                        .normalize('NFD')
                                        .replace(/[\u0300-\u036f]/g, '')
                                        .includes(query)
                                );

                                if (filtered.length === 0) {
                                  return (
                                      <span className="text-xs text-light-outline py-2">
                                Nenhuma característica encontrada para "{traitSearchByPet[pet.localKey]}".
                              </span>
                                  );
                                }

                                return filtered.map((trait) => {
                                  const active = pet.generalTraits.includes(trait.value);
                                  return (
                                      <button
                                          key={trait.value}
                                          type="button"
                                          onClick={() =>
                                              togglePetTrait(pet.localKey, 'generalTraits', trait.value)
                                          }
                                          className={`px-3 py-1 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                              active
                                                  ? 'border-terracotta-orange bg-terracotta-tint text-on-terracotta'
                                                  : 'border-subtle-border bg-card-surface text-light-on-surface-variant hover:bg-light-surface-container-low'
                                          }`}
                                      >
                                        {trait.label}
                                      </button>
                                  );
                                });
                              })()}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 pt-3 border-t border-subtle-border">
                      <span className="text-xs font-semibold text-light-on-surface">
                        {pet.petType === 'DOG'
                            ? 'Características Específicas de Cão (opcional)'
                            : 'Características Específicas de Gato (opcional)'}
                      </span>
                            <div className="flex flex-wrap gap-2">
                              {specificOptions.map((trait) => {
                                const active = pet.specificTraits.includes(trait.value);
                                return (
                                    <button
                                        key={trait.value}
                                        type="button"
                                        onClick={() =>
                                            togglePetTrait(pet.localKey, 'specificTraits', trait.value)
                                        }
                                        className={`px-3 py-1 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                            active
                                                ? 'border-shelter-indigo bg-shelter-indigo-tint text-shelter-indigo'
                                                : 'border-subtle-border text-light-on-surface-variant hover:bg-canvas-bg'
                                        }`}
                                    >
                                      {trait.label}
                                    </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 pt-3 border-t border-subtle-border">
                            <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-light-on-surface">
                          URLs de fotos do pet
                        </span>
                              <button
                                  type="button"
                                  onClick={() =>
                                      updatePetField(pet.localKey, (p) => ({
                                        ...p,
                                        photoUrls: [...p.photoUrls, ''],
                                      }))
                                  }
                                  className="text-xs font-semibold text-shelter-indigo hover:underline cursor-pointer"
                              >
                                + Adicionar foto
                              </button>
                            </div>
                            <div className="flex flex-col gap-2">
                              {pet.photoUrls.map((url, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <input
                                        type="url"
                                        value={url}
                                        onChange={(e) =>
                                            updatePetField(pet.localKey, (p) => ({
                                              ...p,
                                              photoUrls: p.photoUrls.map((u, i) =>
                                                  i === idx ? e.target.value : u
                                              ),
                                            }))
                                        }
                                        placeholder="https://..."
                                        className="flex-1 rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                                    />
                                    {pet.photoUrls.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                updatePetField(pet.localKey, (p) => ({
                                                  ...p,
                                                  photoUrls: p.photoUrls.filter((_, i) => i !== idx),
                                                }))
                                            }
                                            aria-label="Remover foto"
                                            className="p-2 rounded-lg border border-subtle-border text-status-cancelled-text hover:bg-status-cancelled-bg cursor-pointer"
                                        >
                                <span className="material-symbols-outlined text-[18px]">
                                  delete
                                </span>
                                        </button>
                                    )}
                                  </div>
                              ))}
                            </div>
                          </div>

                          {pet.id && (
                              <div className="flex flex-col gap-3 pt-4 border-t border-subtle-border">
                                <h4 className="font-title text-base font-bold text-light-on-surface flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[20px] text-shelter-indigo">
                            vaccines
                          </span>
                                  Carteira de Vacinação do Pet
                                </h4>

                                {pet.vaccinations.length > 0 && (
                                    <ul className="divide-y divide-subtle-border border border-subtle-border rounded-lg bg-canvas-bg">
                                      {pet.vaccinations.map((vac) => {
                                        const appliedDate = vac.appliedAt || vac.applicationDate;
                                        const nextDate = vac.nextDoseAt || vac.nextDoseDate;
                                        return (
                                            <li
                                                key={vac.id}
                                                className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
                                            >
                                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                                    <span className="text-sm font-semibold text-light-on-surface">
                                      {vac.vaccineName || vac.vaccine?.name || 'Vacina'}
                                    </span>
                                                <span className="text-xs text-light-on-surface-variant tabular-nums">
                                      Aplicada: {formatDateBr(appliedDate)}
                                                  {nextDate
                                                      ? ` • Próxima: ${formatDateBr(nextDate)}`
                                                      : ''}
                                    </span>
                                              </div>
                                              <button
                                                  type="button"
                                                  disabled={busyKey === `vac-del-${vac.id}`}
                                                  onClick={() => handleRemoveVaccination(pet, vac.id)}
                                                  aria-label="Remover vacina"
                                                  className="p-1.5 rounded text-status-cancelled-text hover:bg-status-cancelled-bg cursor-pointer disabled:opacity-50"
                                              >
                                    <span className="material-symbols-outlined text-[18px]">
                                      delete
                                    </span>
                                              </button>
                                            </li>
                                        );
                                      })}
                                    </ul>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-canvas-bg border border-subtle-border rounded-lg p-3">
                                  <label className="sm:col-span-4 flex flex-col gap-1">
                            <span className="text-[11px] font-semibold text-light-on-surface-variant">
                              Vacina
                            </span>
                                    <select
                                        value={pet.newVaccineId}
                                        onChange={(e) =>
                                            updatePetField(pet.localKey, (p) => ({
                                              ...p,
                                              newVaccineId: e.target.value,
                                            }))
                                        }
                                        className="w-full rounded border border-subtle-border bg-card-surface px-3 py-2 text-xs text-light-on-surface"
                                    >
                                      <option value="">Selecione</option>
                                      {filteredVaccines.map((v) => (
                                          <option key={v.id} value={v.id}>
                                            {v.name}
                                          </option>
                                      ))}
                                    </select>
                                  </label>

                                  <label className="sm:col-span-3 flex flex-col gap-1">
                            <span className="text-[11px] font-semibold text-light-on-surface-variant">
                              Data de aplicação
                            </span>
                                    <input
                                        type="date"
                                        value={pet.newApplicationDate}
                                        onChange={(e) =>
                                            updatePetField(pet.localKey, (p) => ({
                                              ...p,
                                              newApplicationDate: e.target.value,
                                            }))
                                        }
                                        className="w-full rounded border border-subtle-border bg-card-surface px-3 py-2 text-xs text-light-on-surface tabular-nums"
                                    />
                                  </label>

                                  <label className="sm:col-span-3 flex flex-col gap-1">
                            <span className="text-[11px] font-semibold text-light-on-surface-variant">
                              Próxima dose
                            </span>
                                    <input
                                        type="date"
                                        value={pet.newNextDoseDate}
                                        onChange={(e) =>
                                            updatePetField(pet.localKey, (p) => ({
                                              ...p,
                                              newNextDoseDate: e.target.value,
                                            }))
                                        }
                                        className="w-full rounded border border-subtle-border bg-card-surface px-3 py-2 text-xs text-light-on-surface tabular-nums"
                                    />
                                  </label>

                                  <div className="sm:col-span-2">
                                    <button
                                        type="button"
                                        disabled={busyKey === `vac-add-${pet.id}`}
                                        onClick={() => handleAddVaccination(pet)}
                                        className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded bg-shelter-indigo hover:opacity-95 text-white text-xs font-semibold transition-opacity cursor-pointer disabled:opacity-50"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">add</span>
                                      <span>Adicionar</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                          )}

                          <div className="pt-3 border-t border-subtle-border flex justify-end">
                            <button
                                type="button"
                                disabled={busyKey === pet.localKey}
                                onClick={() => handleSavePet(pet)}
                                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[18px]">save</span>
                              <span>
                          {busyKey === pet.localKey
                              ? 'Salvando...'
                              : pet.id
                                  ? 'Salvar Dados deste Pet'
                                  : 'Cadastrar Pet no Anúncio'}
                        </span>
                            </button>
                          </div>
                        </div>
                    )}
                  </article>
              );
            })}
          </section>
        </main>
      </div>
  );
}