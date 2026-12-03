import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adoptionService, vaccineService } from '../services/api';
import type {
  CastrationStatus,
  PetSex,
  Specie,
  VaccineResponse,
} from '../types/api';

const GENERAL_TRAITS_OPTIONS = [
  { value: 'PLAYFUL', label: 'Brincalhão' },
  { value: 'AFFECTIONATE', label: 'Carinhoso' },
  { value: 'LOVING', label: 'Amoroso' },
  { value: 'FRIENDLY', label: 'Amigável' },
  { value: 'GENTLE', label: 'Gentil' },
  { value: 'CALM', label: 'Calmo' },
  { value: 'DOCILE', label: 'Dócil' },
  { value: 'PROTECTIVE', label: 'Protetor' },
  { value: 'CURIOUS', label: 'Curioso' },
  { value: 'INTELLIGENT', label: 'Inteligente' },
  { value: 'SOCIABLE', label: 'Sociável' },
  { value: 'GOOD_WITH_CHILDREN', label: 'Bom com crianças' },
  { value: 'GOOD_WITH_DOGS', label: 'Bom com outros cães' },
  { value: 'GOOD_WITH_CATS', label: 'Bom com outros gatos' },
  { value: 'PET_FRIENDLY', label: 'Sociável com outros pets' },
  { value: 'APARTMENT_FRIENDLY', label: 'Adequado para apartamentos' },
  { value: 'HOUSE_TRAINED', label: 'Treinado para necessidades' },
  { value: 'LITTER_TRAINED', label: 'Acostumado à caixa de areia' },
];

const DOG_TRAITS_OPTIONS = [
  { value: 'COMPANION_DOG', label: 'Perfil de cão de companhia' },
  { value: 'RETRIEVER', label: 'Gosta de buscar objetos' },
  { value: 'WALKING_COMPANION', label: 'Bom companheiro para caminhadas' },
  { value: 'WATCHDOG', label: 'Alerta sobre estranhos' },
  { value: 'GUARD_DOG', label: 'Comportamento de guarda' },
  { value: 'HERDING_DOG', label: 'Comportamento de pastoreio' },
  { value: 'SPORTING_DOG', label: 'Aptidão para atividades esportivas' },
  { value: 'FETCH_LOVER', label: 'Adora brincar de buscar' },
  { value: 'TUG_OF_WAR_LOVER', label: 'Gosta de cabo de guerra' },
  { value: 'ADVENTUROUS_OUTDOORS', label: 'Aventureiro ao ar livre' },
];

const CAT_TRAITS_OPTIONS = [
  { value: 'LAP_CAT', label: 'Gosta de ficar no colo' },
  { value: 'CUDDLY', label: 'Gosta de ficar aconchegado' },
  { value: 'PURRING', label: 'Ronrona frequentemente' },
  { value: 'KNEADING', label: 'Amassa com as patas' },
  { value: 'WINDOW_WATCHER', label: 'Observa pela janela' },
  { value: 'SUNBATHER', label: 'Gosta de tomar sol' },
  { value: 'CLIMBER', label: 'Gosta de escalar' },
  { value: 'BOX_LOVER', label: 'Gosta de caixas' },
  { value: 'TOY_HUNTER', label: 'Persegue brinquedos' },
  { value: 'QUIET_CAT', label: 'Gato silencioso' },
];

const DOG_BREEDS = [
  { value: 'SRD', label: 'Sem Raça Definida (SRD)' },
  { value: 'MESTICO', label: 'Mestiço' },
  { value: 'GOLDEN_RETRIEVER', label: 'Golden Retriever' },
  { value: 'LABRADOR_RETRIEVER', label: 'Labrador Retriever' },
  { value: 'POODLE', label: 'Poodle' },
  { value: 'SHIH_TZU', label: 'Shih Tzu' },
  { value: 'YORKSHIRE_TERRIER', label: 'Yorkshire Terrier' },
  { value: 'DACHSHUND', label: 'Dachshund' },
  { value: 'BEAGLE', label: 'Beagle' },
  { value: 'BULLDOG_FRANCES', label: 'Bulldog Francês' },
  { value: 'PUG', label: 'Pug' },
  { value: 'PINCHER_MINIATURA', label: 'Pinscher Miniatura' },
  { value: 'PASTOR_ALEMAO', label: 'Pastor Alemão' },
  { value: 'BORDER_COLLIE', label: 'Border Collie' },
  { value: 'ROTTWEILER', label: 'Rottweiler' },
  { value: 'AMERICAN_PIT_BULL_TERRIER', label: 'Pit Bull' },
  { value: 'HUSKY_SIBERIANO', label: 'Husky Siberiano' },
  { value: 'CHIHUAHUA', label: 'Chihuahua' },
  { value: 'LULU_DA_POMERANIA', label: 'Lulu da Pomerânia' },
  { value: 'MALTES', label: 'Maltês' },
  { value: 'COCKER_SPANIEL_INGLES', label: 'Cocker Spaniel Inglês' },
  { value: 'BOXER', label: 'Boxer' },
  { value: 'FILA_BRASILEIRO', label: 'Fila Brasileiro' },
  { value: 'TERRIER_BRASILEIRO', label: 'Terrier Brasileiro' },
];

const CAT_BREEDS = [
  { value: 'SRD', label: 'Sem Raça Definida (SRD)' },
  { value: 'MESTICO', label: 'Mestiço' },
  { value: 'BRAZILIAN_SHORTHAIR', label: 'Pelo Curto Brasileiro' },
  { value: 'DOMESTIC_SHORTHAIR', label: 'Pelo Curto Doméstico' },
  { value: 'SIAMESE', label: 'Siamês' },
  { value: 'PERSIAN', label: 'Persa' },
  { value: 'MAINE_COON', label: 'Maine Coon' },
  { value: 'RAGDOLL', label: 'Ragdoll' },
  { value: 'BENGAL', label: 'Bengal' },
  { value: 'SPHYNX', label: 'Sphynx' },
  { value: 'BRITISH_SHORTHAIR', label: 'British Shorthair' },
  { value: 'RUSSIAN_BLUE', label: 'Azul Russo' },
  { value: 'TURKISH_ANGORA', label: 'Angorá Turco' },
  { value: 'HIMALAYAN', label: 'Himalaio' },
  { value: 'SCOTTISH_FOLD', label: 'Scottish Fold' },
];

const UF_OPTIONS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
  'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
  'SP', 'SE', 'TO',
];

interface PetFormState {
  petType: Specie;
  name: string;
  description: string;
  weight: string;
  birth: string;
  estimatedBirth: boolean;
  genre: PetSex;
  castration: CastrationStatus;
  breed: string;
  generalTraits: string[];
  specificTraits: string[];
  photoUrls: string[];
  vaccinations: {
    vaccineId: string;
    applicationDate: string;
    nextDoseDate: string;
  }[];
}

function createEmptyPet(): PetFormState {
  return {
    petType: 'DOG',
    name: '',
    description: '',
    weight: '',
    birth: '',
    estimatedBirth: false,
    genre: 'MALE',
    castration: 'CASTRATED',
    breed: 'SRD',
    generalTraits: ['PLAYFUL', 'AFFECTIONATE', 'FRIENDLY'],
    specificTraits: ['COMPANION_DOG'],
    photoUrls: [''],
    vaccinations: [],
  };
}

export default function CreateAdoptionPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [availableVaccines, setAvailableVaccines] = useState<VaccineResponse[]>([]);

  // Etapa 1
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [stateUf, setStateUf] = useState('RN');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [cepLoading, setCepLoading] = useState(false);

  // Etapa 2 (lista de pets + índice ativo)
  const [pets, setPets] = useState<PetFormState[]>([createEmptyPet()]);
  const [activePetIdx, setActivePetIdx] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    vaccineService
      .list()
      .then((res: any) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.content || [];
        setAvailableVaccines(list);
      })
      .catch(() => setAvailableVaccines([]));
  }, []);

  const currentPet = pets[activePetIdx] || pets[0];

  const updateCurrentPet = (updater: (prev: PetFormState) => PetFormState) => {
    setPets((prev) => prev.map((p, i) => (i === activePetIdx ? updater(p) : p)));
  };

  const handleSearchCep = async () => {
    const cleanCep = zipCode.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;
    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        if (data.uf) setStateUf(data.uf);
        if (data.localidade) setCity(data.localidade);
        if (data.bairro) setNeighborhood(data.bairro);
        if (data.logradouro) setStreet(data.logradouro);
      }
    } catch {
      // ignora erro de rede do ViaCEP
    } finally {
      setCepLoading(false);
    }
  };

  const handleGoToStep2 = () => {
    setErrorMsg(null);
    if (!title.trim() || !description.trim()) {
      setErrorMsg('Preencha o título e a descrição do anúncio.');
      return;
    }
    if (!zipCode.trim() || !stateUf || !city.trim() || !neighborhood.trim() || !street.trim() || !number.trim()) {
      setErrorMsg('Preencha todos os campos obrigatórios do endereço.');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTrait = (field: 'generalTraits' | 'specificTraits', value: string) => {
    updateCurrentPet((pet) => {
      const exists = pet[field].includes(value);
      return {
        ...pet,
        [field]: exists
          ? pet[field].filter((item) => item !== value)
          : [...pet[field], value],
      };
    });
  };

  const handleChangeSpecies = (newType: Specie) => {
    updateCurrentPet((pet) => ({
      ...pet,
      petType: newType,
      breed: 'SRD',
      specificTraits: newType === 'DOG' ? ['COMPANION_DOG'] : ['LAP_CAT'],
    }));
  };

  const handleAddPet = () => {
    setPets((prev) => [...prev, createEmptyPet()]);
    setActivePetIdx(pets.length);
  };

  const handleRemovePet = (idx: number) => {
    if (pets.length <= 1) return;
    setPets((prev) => prev.filter((_, i) => i !== idx));
    setActivePetIdx((prev) => (prev >= idx && prev > 0 ? prev - 1 : 0));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    for (let i = 0; i < pets.length; i++) {
      const p = pets[i];
      const label = p.name.trim() || `Pet ${i + 1}`;
      if (!p.name.trim()) {
        setActivePetIdx(i);
        setErrorMsg(`Informe o nome do ${label}.`);
        return;
      }
      const weightNum = Number(p.weight);
      if (!weightNum || weightNum <= 0) {
        setActivePetIdx(i);
        setErrorMsg(`Informe um peso válido maior que zero para ${label}.`);
        return;
      }
      if (!p.birth) {
        setActivePetIdx(i);
        setErrorMsg(`Informe a data de nascimento (ou estimada) de ${label}.`);
        return;
      }
      if (p.generalTraits.length < 3) {
        setActivePetIdx(i);
        setErrorMsg(`Selecione pelo menos 3 características gerais para ${label}.`);
        return;
      }
      if (p.specificTraits.length < 1) {
        setActivePetIdx(i);
        setErrorMsg(`Selecione pelo menos 1 característica específica para ${label}.`);
        return;
      }
      const validPhotos = p.photoUrls.map((u) => u.trim()).filter(Boolean);
      if (validPhotos.length === 0) {
        setActivePetIdx(i);
        setErrorMsg(`Adicione pelo menos 1 URL de foto válida para ${label}.`);
        return;
      }
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      address: {
        cep: zipCode.replace(/\D/g, ''),
        state: stateUf,
        city: city.trim(),
        neighborhood: neighborhood.trim(),
        street: street.trim(),
        number: number.trim(),
        ...(complement.trim() ? { complement: complement.trim() } : {}),
      },
      pets: pets.map((p) => {
        const validPhotos = p.photoUrls.map((u) => u.trim()).filter(Boolean);
        const validVaccines = p.vaccinations
          .filter((v) => v.vaccineId && v.applicationDate)
          .map((v) => ({
            vaccineId: Number(v.vaccineId),
            appliedAt: v.applicationDate,
            ...(v.nextDoseDate ? { nextDoseAt: v.nextDoseDate } : {}),
          }));

        const basePet = {
          petType: p.petType,
          name: p.name.trim(),
          description: p.description.trim() || description.trim(),
          weight: Number(p.weight),
          birth: p.birth,
          estimatedBirth: p.estimatedBirth,
          breed: p.breed,
          genre: p.genre,
          castration: p.castration,
          generalTraits: p.generalTraits,
          photoUrls: validPhotos,
          vaccinations: validVaccines,
        };

        return p.petType === 'DOG'
          ? { ...basePet, dogTraits: p.specificTraits }
          : { ...basePet, catTraits: p.specificTraits };
      }),
    };

    setSubmitting(true);
    try {
      const res = await adoptionService.create(payload as any);
      const createdId = (res.data as any)?.id;
      navigate(createdId ? `/adoptions/${createdId}` : '/my-adoptions');
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
        setErrorMsg(data.errors.map((e: any) => e.defaultMessage || e.message).join(' • '));
      } else {
        setErrorMsg(
          data?.message ||
            'Não foi possível publicar o anúncio. Verifique se todos os campos e URLs de foto são válidos.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const breedOptions = currentPet.petType === 'DOG' ? DOG_BREEDS : CAT_BREEDS;
  const specificTraitOptions =
    currentPet.petType === 'DOG' ? DOG_TRAITS_OPTIONS : CAT_TRAITS_OPTIONS;
  const filteredVaccines = (Array.isArray(availableVaccines) ? availableVaccines : []).filter(
    (v) => !v.targetSpecie || v.targetSpecie === 'BOTH' || v.targetSpecie === currentPet.petType
  );
  const previewPhoto = currentPet.photoUrls.find((u) => u.trim().startsWith('http'));

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
      <header className="sticky top-0 z-40 bg-card-surface border-b border-subtle-border shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-[72px] flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-light-on-surface-variant hover:text-light-on-surface transition-colors rounded px-1"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            <span className="text-sm font-semibold">Voltar para Vitrine</span>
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
            <span className="material-symbols-outlined text-[15px]">verified</span>
            Publicação Guiada
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-3xl font-bold text-light-on-surface">
              Publicar Novo Anúncio
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Preencha os dados do anúncio e cadastre um ou mais pets para adoção responsável.
            </p>
          </div>

          <nav
            aria-label="Etapas do formulário"
            className="bg-card-surface border border-subtle-border rounded-xl p-4 shadow-sm"
          >
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <li>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    step === 1
                      ? 'bg-terracotta-tint/60 border-terracotta-orange'
                      : 'bg-canvas-bg border-subtle-border'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      step === 1
                        ? 'bg-terracotta-orange text-on-terracotta'
                        : 'bg-status-available-bg text-status-available-text'
                    }`}
                  >
                    1
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[11px] font-semibold text-on-terracotta">Etapa 1</span>
                    <span className="text-sm font-semibold text-light-on-surface">
                      Informações do Anúncio e Endereço
                    </span>
                  </span>
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={handleGoToStep2}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    step === 2
                      ? 'bg-terracotta-tint/60 border-terracotta-orange'
                      : 'bg-canvas-bg border-subtle-border hover:bg-light-surface-container-low'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      step === 2
                        ? 'bg-terracotta-orange text-on-terracotta'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    2
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[11px] font-semibold text-light-outline">Etapa 2</span>
                    <span className="text-sm font-semibold text-light-on-surface-variant">
                      Cadastro dos Pets do Anúncio
                    </span>
                  </span>
                </button>
              </li>
            </ol>
          </nav>
        </div>

        {errorMsg && (
          <div className="bg-status-cancelled-bg border border-status-cancelled/30 text-status-cancelled-text rounded-xl p-4 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {step === 1 && (
          <section className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 sm:p-8 flex flex-col gap-6">
            <h2 className="font-headline text-xl font-bold text-light-on-surface border-b border-subtle-border pb-3">
              1. Informações do Anúncio e Endereço
            </h2>

            <div className="flex flex-col gap-6">
              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Título do anúncio *
                  </span>
                  <span className="font-mono text-xs text-light-outline tabular-nums">
                    {title.length}/100
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Filhote dócil para adoção responsável"
                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Descrição detalhada do anúncio *
                  </span>
                  <span className="font-mono text-xs text-light-outline tabular-nums">
                    {description.length}/2000
                  </span>
                </div>
                <textarea
                  rows={5}
                  maxLength={2000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Conte a história do(s) pet(s), rotina, temperamento, exigências para adoção responsável..."
                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-4 pt-3 border-t border-subtle-border">
                <h3 className="font-title text-base font-bold text-light-on-surface flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[20px] text-shelter-indigo">
                    location_on
                  </span>
                  Endereço de retirada / visita
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">CEP *</span>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        onBlur={handleSearchCep}
                        placeholder="59000-000"
                        inputMode="numeric"
                        className="w-full rounded-lg border border-subtle-border bg-card-surface pl-3.5 pr-10 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSearchCep}
                        disabled={cepLoading}
                        aria-label="Buscar CEP"
                        className="absolute right-2 p-1 rounded text-shelter-indigo hover:bg-shelter-indigo-tint cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[20px]">search</span>
                      </button>
                    </div>
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Estado (UF) *</span>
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
                    <span className="text-xs font-semibold text-light-on-surface">Cidade *</span>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Natal"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-3 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Bairro *</span>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Tirol"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-3 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Rua *</span>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Av. Hermes da Fonseca"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Número *</span>
                    <input
                      type="text"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="850"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-4 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Complemento</span>
                    <input
                      type="text"
                      value={complement}
                      onChange={(e) => setComplement(e.target.value)}
                      placeholder="Casa B, próximo à praça (opcional)"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-subtle-border flex justify-end">
                <button
                  type="button"
                  onClick={handleGoToStep2}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <span>Próximo: Adicionar Pets</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="flex flex-col gap-6">
            <div className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-light-on-surface-variant">
                  Pets no anúncio ({pets.length}):
                </span>
                {pets.map((p, idx) => (
                  <div
                    key={idx}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      idx === activePetIdx
                        ? 'bg-shelter-indigo text-white'
                        : 'bg-shelter-indigo-tint text-shelter-indigo'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActivePetIdx(idx)}
                      className="inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">pets</span>
                      <span>
                        {p.name.trim() || `Pet ${idx + 1}`} •{' '}
                        {p.petType === 'DOG' ? 'Cachorro' : 'Gato'}
                      </span>
                    </button>
                    {pets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePet(idx)}
                        aria-label="Remover pet"
                        className="ml-1 hover:opacity-75 cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddPet}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-shelter-indigo text-shelter-indigo hover:bg-shelter-indigo-tint text-xs font-semibold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Adicionar outro pet ao anúncio</span>
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 sm:p-8 flex flex-col gap-6"
            >
              <h2 className="font-headline text-xl font-bold text-light-on-surface border-b border-subtle-border pb-3">
                2. Cadastro do Pet ({activePetIdx + 1} de {pets.length})
              </h2>

              <fieldset className="flex flex-col gap-2">
                <legend className="text-xs font-semibold text-light-on-surface mb-1">
                  Espécie *
                </legend>
                <div className="grid grid-cols-2 gap-4">
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name={`pet_species_${activePetIdx}`}
                      checked={currentPet.petType === 'DOG'}
                      onChange={() => handleChangeSpecies('DOG')}
                      className="peer sr-only"
                    />
                    <span className="flex items-center justify-center gap-2 p-4 rounded-lg border border-subtle-border bg-card-surface peer-checked:border-terracotta-orange peer-checked:bg-terracotta-tint/60 transition-colors">
                      <span className="material-symbols-outlined text-[24px] text-light-primary">
                        sound_detection_dog_barking
                      </span>
                      <span className="font-title text-base text-light-on-surface font-semibold">
                        Cachorro
                      </span>
                    </span>
                  </label>

                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name={`pet_species_${activePetIdx}`}
                      checked={currentPet.petType === 'CAT'}
                      onChange={() => handleChangeSpecies('CAT')}
                      className="peer sr-only"
                    />
                    <span className="flex items-center justify-center gap-2 p-4 rounded-lg border border-subtle-border bg-card-surface peer-checked:border-shelter-indigo peer-checked:bg-shelter-indigo-tint/60 transition-colors">
                      <span className="material-symbols-outlined text-[24px] text-shelter-indigo">
                        pets
                      </span>
                      <span className="font-title text-base text-light-on-surface font-semibold">
                        Gato
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                <label className="sm:col-span-3 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Nome do pet (máx. 30 caracteres) *
                  </span>
                  <input
                    type="text"
                    maxLength={30}
                    required
                    value={currentPet.name}
                    onChange={(e) =>
                      updateCurrentPet((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Ex: Caramelo"
                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                  />
                </label>

                <label className="sm:col-span-3 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Peso (kg) *</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max={currentPet.petType === 'DOG' ? 160 : 30}
                    required
                    value={currentPet.weight}
                    onChange={(e) =>
                      updateCurrentPet((p) => ({ ...p, weight: e.target.value }))
                    }
                    placeholder="Ex: 12.5"
                    inputMode="decimal"
                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                  />
                </label>

                <div className="sm:col-span-3 flex flex-col gap-1.5">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">
                      Data de nascimento *
                    </span>
                    <input
                      type="date"
                      required
                      max={new Date().toISOString().split('T')[0]}
                      value={currentPet.birth}
                      onChange={(e) =>
                        updateCurrentPet((p) => ({ ...p, birth: e.target.value }))
                      }
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer mt-1">
                    <input
                      type="checkbox"
                      checked={currentPet.estimatedBirth}
                      onChange={(e) =>
                        updateCurrentPet((p) => ({ ...p, estimatedBirth: e.target.checked }))
                      }
                      className="rounded text-terracotta-orange focus:ring-terracotta-orange border-subtle-border"
                    />
                    <span className="text-xs text-light-on-surface-variant">Data estimada</span>
                  </label>
                </div>

                <label className="sm:col-span-3 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Sexo *</span>
                  <select
                    value={currentPet.genre}
                    onChange={(e) =>
                      updateCurrentPet((p) => ({ ...p, genre: e.target.value as PetSex }))
                    }
                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                  >
                    <option value="MALE">Macho</option>
                    <option value="FEMALE">Fêmea</option>
                  </select>
                </label>

                <label className="sm:col-span-3 flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Status de Castração *
                  </span>
                  <select
                    value={currentPet.castration}
                    onChange={(e) =>
                      updateCurrentPet((p) => ({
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
                  <span className="text-xs font-semibold text-light-on-surface">Raça *</span>
                  <select
                    value={currentPet.breed}
                    onChange={(e) =>
                      updateCurrentPet((p) => ({ ...p, breed: e.target.value }))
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

              <div className="flex flex-col gap-2 pt-3 border-t border-subtle-border">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Características Gerais *
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-status-progress-bg text-status-progress-text text-[11px] font-semibold">
                    Selecionadas: {currentPet.generalTraits.length} (mínimo 3)
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {GENERAL_TRAITS_OPTIONS.map((trait) => {
                    const active = currentPet.generalTraits.includes(trait.value);
                    return (
                      <button
                        key={trait.value}
                        type="button"
                        onClick={() => toggleTrait('generalTraits', trait.value)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-terracotta-orange bg-terracotta-tint text-on-terracotta'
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-light-on-surface">
                    {currentPet.petType === 'DOG'
                      ? 'Características Específicas de Cão *'
                      : 'Características Específicas de Gato *'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-shelter-indigo-tint text-shelter-indigo text-[11px] font-semibold">
                    Selecionadas: {currentPet.specificTraits.length} (mínimo 1)
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {specificTraitOptions.map((trait) => {
                    const active = currentPet.specificTraits.includes(trait.value);
                    return (
                      <button
                        key={trait.value}
                        type="button"
                        onClick={() => toggleTrait('specificTraits', trait.value)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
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
                    Fotos do Pet (mínimo 1 URL válida) *
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentPet((p) => ({ ...p, photoUrls: [...p.photoUrls, ''] }))
                    }
                    className="inline-flex items-center gap-1 text-xs text-shelter-indigo hover:underline font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    Adicionar URL de foto
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {currentPet.photoUrls.map((url, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="url"
                        value={url}
                        onChange={(e) =>
                          updateCurrentPet((p) => ({
                            ...p,
                            photoUrls: p.photoUrls.map((u, i) => (i === idx ? e.target.value : u)),
                          }))
                        }
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                      />
                      {currentPet.photoUrls.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateCurrentPet((p) => ({
                              ...p,
                              photoUrls: p.photoUrls.filter((_, i) => i !== idx),
                            }))
                          }
                          className="px-2.5 py-2 rounded-lg border border-subtle-border text-status-cancelled text-xs font-semibold cursor-pointer"
                        >
                          Remover
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {previewPhoto && (
                  <div className="flex items-center gap-3 mt-1">
                    <div className="w-20 h-16 rounded-lg overflow-hidden border border-subtle-border bg-canvas-bg">
                      <img
                        src={previewPhoto}
                        alt="Pré-visualização"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-xs text-light-on-surface-variant">
                      Pré-visualização da foto principal
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-subtle-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Vacinas Aplicadas (opcional)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentPet((p) => ({
                        ...p,
                        vaccinations: [
                          ...p.vaccinations,
                          {
                            vaccineId: filteredVaccines[0]?.id
                              ? String(filteredVaccines[0].id)
                              : '',
                            applicationDate: '',
                            nextDoseDate: '',
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs text-shelter-indigo hover:underline font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    Adicionar vacina
                  </button>
                </div>

                {currentPet.vaccinations.length === 0 ? (
                  <p className="text-xs text-light-outline">
                    Clique em “+ Adicionar vacina” se desejar registrar vacinas aplicadas.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {currentPet.vaccinations.map((vac, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-canvas-bg border border-subtle-border rounded-lg p-3 items-end"
                      >
                        <label className="sm:col-span-2 flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-light-on-surface-variant">
                            Vacina
                          </span>
                          <select
                            value={vac.vaccineId}
                            onChange={(e) =>
                              updateCurrentPet((p) => ({
                                ...p,
                                vaccinations: p.vaccinations.map((item, i) =>
                                  i === idx ? { ...item, vaccineId: e.target.value } : item
                                ),
                              }))
                            }
                            className="w-full rounded border border-subtle-border bg-card-surface px-3 py-2 text-xs text-light-on-surface"
                          >
                            <option value="">Selecione a vacina</option>
                            {filteredVaccines.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-light-on-surface-variant">
                            Aplicação
                          </span>
                          <input
                            type="date"
                            value={vac.applicationDate}
                            onChange={(e) =>
                              updateCurrentPet((p) => ({
                                ...p,
                                vaccinations: p.vaccinations.map((item, i) =>
                                  i === idx ? { ...item, applicationDate: e.target.value } : item
                                ),
                              }))
                            }
                            className="w-full rounded border border-subtle-border bg-card-surface px-3 py-2 text-xs text-light-on-surface"
                          />
                        </label>

                        <div className="flex items-end gap-1">
                          <label className="flex-1 flex flex-col gap-1">
                            <span className="text-[11px] font-semibold text-light-on-surface-variant">
                              Próxima dose
                            </span>
                            <input
                              type="date"
                              value={vac.nextDoseDate}
                              onChange={(e) =>
                                updateCurrentPet((p) => ({
                                  ...p,
                                  vaccinations: p.vaccinations.map((item, i) =>
                                    i === idx ? { ...item, nextDoseDate: e.target.value } : item
                                  ),
                                }))
                              }
                              className="w-full rounded border border-subtle-border bg-card-surface px-3 py-2 text-xs text-light-on-surface"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateCurrentPet((p) => ({
                                ...p,
                                vaccinations: p.vaccinations.filter((_, i) => i !== idx),
                              }))
                            }
                            className="px-2 py-2 rounded border border-subtle-border text-status-cancelled text-xs font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-subtle-border flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-light-on-surface text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                  <span>Voltar</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  <span>{submitting ? 'Publicando...' : 'Publicar Anúncio'}</span>
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}