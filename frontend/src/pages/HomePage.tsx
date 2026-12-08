import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/NavBar';
import { adoptionService } from '../services/api';
import type {
  AdoptionResponse,
  AdoptionStatus,
  CastrationStatus,
  Specie,
} from '../types/api';

const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

const STATUS_BADGE: Record<
  AdoptionStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  UP_FOR_ADOPTION: {
    label: 'Para adoção',
    bg: 'bg-status-available-bg',
    text: 'text-status-available-text',
    dot: 'bg-status-available',
  },
  IN_PROGRESS: {
    label: 'Em progresso',
    bg: 'bg-status-progress-bg',
    text: 'text-status-progress-text',
    dot: 'bg-status-progress',
  },
  ADOPTED: {
    label: 'Adotado',
    bg: 'bg-status-adopted-bg',
    text: 'text-status-adopted-text',
    dot: 'bg-status-adopted',
  },
  CANCELED: {
    label: 'Cancelado',
    bg: 'bg-status-cancelled-bg',
    text: 'text-status-cancelled-text',
    dot: 'bg-status-cancelled',
  },
};

const CASTRATION_LABEL: Record<CastrationStatus, { label: string; style: string }> = {
  CASTRATED: {
    label: 'Castrado',
    style: 'bg-shelter-indigo-tint text-shelter-indigo',
  },
  GUARANTEED: {
    label: 'Castração garantida',
    style: 'bg-terracotta-tint text-on-terracotta',
  },
  ACCESSIBLE: {
    label: 'Castração facilitada',
    style: 'bg-shelter-indigo-tint text-shelter-indigo',
  },
  NONE: {
    label: 'Não castrado',
    style: 'bg-canvas-bg text-light-on-surface-variant',
  },
};

function formatRelativeDate(isoDate?: string): string {
  if (!isoDate) return 'Recente';
  const created = new Date(isoDate);
  if (Number.isNaN(created.getTime())) return 'Recente';
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Publicado hoje';
  if (diffDays === 1) return 'Há 1 dia';
  return `Há ${diffDays} dias`;
}

export default function HomePage() {
  const [adoptions, setAdoptions] = useState<AdoptionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Paginação e Ordenação
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sort, setSort] = useState('id,desc');

  // Filtros
  const [status, setStatus] = useState<AdoptionStatus>('UP_FOR_ADOPTION');
  const [stateUf, setStateUf] = useState('');
  const [city, setCity] = useState('');
  const [specie, setSpecie] = useState<Specie | ''>('');
  const [lifeStages, setLifeStages] = useState<string[]>([]);
  const [genders, setGenders] = useState<string[]>([]);
  const [breed, setBreed] = useState('');

  const fetchAdoptions = async (targetPage = page) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params: Record<string, unknown> = {
        page: targetPage,
        size: 9,
        sort,
        status,
      };
      if (stateUf) params.state = stateUf;
      if (city.trim()) params.city = city.trim();
      if (specie) params.specie = specie;
      if (breed) params.breed = breed;
      if (genders.length === 1) params.sex = genders[0];
      if (lifeStages.length > 0) params.lifeStage = lifeStages.join(',');

      const response = await adoptionService.list(params);
      setAdoptions(response.data.content);
      setTotalPages(response.data.page.totalPages);
      setTotalElements(response.data.page.totalElements);
    } catch {
      setErrorMsg('Não foi possível carregar os anúncios. Verifique se o servidor está online.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdoptions(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sort]);

  const handleApplyFilters = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchAdoptions(0);
    setMobileFiltersOpen(false);
  };

  const handleClearFilters = () => {
    setStatus('UP_FOR_ADOPTION');
    setStateUf('');
    setCity('');
    setSpecie('');
    setLifeStages([]);
    setGenders([]);
    setBreed('');
    setPage(0);
    setTimeout(() => fetchAdoptions(0), 0);
  };

  const toggleCheckbox = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
      <Navbar
        citySearch={city}
        onCitySearchChange={setCity}
        onSearchSubmit={handleApplyFilters}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-6">
        {/* Botão retrátil de filtros para mobile */}
        <div className="lg:hidden mb-4 flex items-center justify-between">
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-card-surface border border-subtle-border text-sm font-semibold text-light-on-surface shadow-sm"
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
            <span>Filtros de busca</span>
          </button>
          <span className="text-xs text-light-on-surface-variant">
            {totalElements} {totalElements === 1 ? 'anúncio' : 'anúncios'}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Sidebar de Filtros à esquerda (~280px) */}
          <aside
            aria-label="Filtros de busca"
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden'
            } lg:block w-full lg:w-[280px] shrink-0 bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6`}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-subtle-border">
              <h2 className="font-title text-base font-bold text-light-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-shelter-indigo">
                  filter_list
                </span>
                Filtros
              </h2>
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-semibold text-shelter-indigo hover:underline cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="flex flex-col gap-4">
              {/* Status do Anúncio */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-xs font-semibold text-light-on-surface mb-1">
                  Status do Anúncio
                </legend>
                {(
                  [
                    { value: 'UP_FOR_ADOPTION', label: 'Para adoção' },
                    { value: 'IN_PROGRESS', label: 'Adoção em progresso' },
                    { value: 'ADOPTED', label: 'Adotado' },
                  ] as const
                ).map((item) => (
                  <label key={item.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={status === item.value}
                      onChange={() => setStatus(item.value)}
                      className="text-terracotta-orange focus:ring-terracotta-orange border-subtle-border"
                    />
                    <span className="text-sm text-light-on-surface-variant">{item.label}</span>
                  </label>
                ))}
              </fieldset>

              <hr className="border-subtle-border" />

              {/* Localização */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-light-on-surface">Localização</span>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-light-on-surface-variant">Estado (UF)</span>
                  <select
                    value={stateUf}
                    onChange={(e) => setStateUf(e.target.value)}
                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3 py-2 text-sm text-light-on-surface focus:border-shelter-indigo focus:outline-none"
                  >
                    <option value="">Todos os estados</option>
                    {UFS.map((uf) => (
                      <option key={uf} value={uf}>
                        {uf}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-light-on-surface-variant">Cidade</span>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: Natal, Parnamirim"
                    className="w-full rounded-lg border border-subtle-border bg-card-surface px-3 py-2 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:outline-none"
                  />
                </label>
              </div>

              <hr className="border-subtle-border" />

              {/* Espécie */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-xs font-semibold text-light-on-surface mb-1">Espécie</legend>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { value: '', label: 'Todos' },
                      { value: 'DOG', label: 'Cachorro' },
                      { value: 'CAT', label: 'Gato' },
                    ] as const
                  ).map((sp) => (
                    <label key={sp.label} className="cursor-pointer">
                      <input
                        type="radio"
                        name="species"
                        checked={specie === sp.value}
                        onChange={() => setSpecie(sp.value)}
                        className="sr-only"
                      />
                      <span
                        className={`block text-center py-1.5 px-2 rounded-lg border text-xs font-semibold transition-colors ${
                          specie === sp.value
                            ? 'border-terracotta-orange bg-terracotta-tint text-on-terracotta'
                            : 'border-subtle-border text-light-on-surface-variant'
                        }`}
                      >
                        {sp.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <hr className="border-subtle-border" />

              {/* Fase da Vida */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-xs font-semibold text-light-on-surface mb-1">
                  Fase da Vida
                </legend>
                {[
                  { value: 'PUPPY', label: 'Filhote (0-1 ano)' },
                  { value: 'YOUNG_ADULT', label: 'Adulto jovem (1-6 anos)' },
                  { value: 'MATURE_ADULT', label: 'Adulto maduro (6-10 anos)' },
                  { value: 'SENIOR', label: 'Idoso (10+ anos)' },
                ].map((stage) => (
                  <label key={stage.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lifeStages.includes(stage.value)}
                      onChange={() => toggleCheckbox(lifeStages, stage.value, setLifeStages)}
                      className="rounded text-terracotta-orange focus:ring-terracotta-orange border-subtle-border"
                    />
                    <span className="text-sm text-light-on-surface-variant">{stage.label}</span>
                  </label>
                ))}
              </fieldset>

              <hr className="border-subtle-border" />

              {/* Sexo do Pet */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-xs font-semibold text-light-on-surface mb-1">
                  Sexo do Pet
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'MALE', label: 'Macho' },
                    { value: 'FEMALE', label: 'Fêmea' },
                  ].map((g) => (
                    <label key={g.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={genders.includes(g.value)}
                        onChange={() => toggleCheckbox(genders, g.value, setGenders)}
                        className="rounded text-terracotta-orange focus:ring-terracotta-orange border-subtle-border"
                      />
                      <span className="text-sm text-light-on-surface-variant">{g.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <hr className="border-subtle-border" />

              {/* Raça */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Raça</span>
                <input
                  type="text"
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  placeholder="Ex: SRD, Siamês, Golden..."
                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3 py-2 text-sm text-light-on-surface focus:border-shelter-indigo focus:outline-none"
                />
              </label>

              {/* Botões de ação do filtro */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Aplicar Filtros
                </button>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-center py-1 text-xs font-semibold text-shelter-indigo hover:underline cursor-pointer"
                >
                  Limpar filtros
                </button>
              </div>
            </form>
          </aside>

          {/* Área Principal à direita */}
          <section className="flex-1 min-w-0 w-full flex flex-col gap-6">
            {/* Cabeçalho com contador de resultados e ordenação */}
            {/*<div className="bg-card-surface border border-subtle-border rounded-xl px-6 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">*/}
            {/*  <div>*/}
            {/*    <h1 className="font-headline text-2xl font-bold text-light-on-surface">*/}
            {/*      Vitrine de Adoções*/}
            {/*    </h1>*/}
            {/*    <p className="text-sm text-light-on-surface-variant tabular-nums">*/}
            {/*      {loading*/}
            {/*        ? 'Buscando anúncios...'*/}
            {/*        : `Mostrando ${adoptions.length} de ${totalElements} anúncios`}*/}
            {/*    </p>*/}
            {/*  </div>*/}
            {/*  <div className="flex items-center gap-2">*/}
            {/*    <label*/}
            {/*      htmlFor="sort-select"*/}
            {/*      className="text-xs font-semibold text-light-on-surface-variant shrink-0"*/}
            {/*    >*/}
            {/*      Ordenar por:*/}
            {/*    </label>*/}
            {/*    <select*/}
            {/*      id="sort-select"*/}
            {/*      value={sort}*/}
            {/*      onChange={(e) => {*/}
            {/*        setSort(e.target.value);*/}
            {/*        setPage(0);*/}
            {/*      }}*/}
            {/*      className="rounded-lg border border-subtle-border bg-card-surface px-3 py-1.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:outline-none"*/}
            {/*    >*/}
            {/*      <option value="id,desc">Mais recentes</option>*/}
            {/*    <option value="id,asc">Mais antigos</option>*/}
            {/*      <option value="title,asc">Título (A–Z)</option>*/}
            {/*    </select>*/}
            {/*  </div>*/}
            {/*</div>*/}
            <div className="bg-card-surface border border-subtle-border rounded-xl px-6 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-headline text-2xl font-bold text-light-on-surface">
                  Vitrine de Adoções
                </h1>
                <p className="text-sm text-light-on-surface-variant tabular-nums">
                  {loading
                      ? 'Buscando anúncios...'
                      : `Mostrando ${adoptions.length} de ${totalElements} anúncios`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                    to="/my-adoption-requests"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-light-on-surface text-sm font-semibold transition-colors"
                >
      <span className="material-symbols-outlined text-[20px]">
        favorite
      </span>
                  Meus Interesses
                </Link>

                <div className="flex items-center gap-2">
                  <label
                      htmlFor="sort-select"
                      className="text-xs font-semibold text-light-on-surface-variant shrink-0"
                  >
                    Ordenar por:
                  </label>

                  <select
                      id="sort-select"
                      value={sort}
                      onChange={(e) => {
                        setSort(e.target.value);
                        setPage(0);
                      }}
                      className="rounded-lg border border-subtle-border bg-card-surface px-3 py-1.5 text-sm text-light-on-surface"
                  >
                    <option value="id,desc">Mais recentes</option>
                    <option value="id,asc">Mais antigos</option>
                    <option value="title,asc">Título (A–Z)</option>
                  </select>
                </div>
              </div>
            </div>
            {/* Estados de Carregamento, Erro ou Lista Vazia */}
            {errorMsg ? (
              <div className="bg-status-cancelled-bg border border-status-cancelled/30 text-status-cancelled-text rounded-xl p-6 text-center">
                <p className="font-semibold">{errorMsg}</p>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-80 bg-card-surface border border-subtle-border rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : adoptions.length === 0 ? (
              <div className="bg-card-surface border border-subtle-border rounded-xl p-12 text-center flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[40px] text-light-outline">
                  pets
                </span>
                <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                  Nenhum anúncio encontrado
                </h2>
                <p className="text-sm text-light-on-surface-variant max-w-md">
                  Tente ajustar os filtros de localização ou espécie, ou seja o primeiro a divulgar um pet!
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-2 px-4 py-2 rounded-lg bg-shelter-indigo-tint text-shelter-indigo text-sm font-semibold hover:underline"
                >
                  Limpar todos os filtros
                </button>
              </div>
            ) : (
              /* Grid responsivo (3 colunas no desktop) de Cards de Anúncio */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {adoptions.map((adoption) => {
                  const mainPet = adoption.pets[0];
                  const coverImage =
                    mainPet?.photoUrls?.[0] ||
                    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80';
                  const statusStyle = STATUS_BADGE[adoption.status] || STATUS_BADGE.UP_FOR_ADOPTION;
                  const castrationInfo = mainPet
                    ? CASTRATION_LABEL[mainPet.castrationStatus]
                    : null;

                  return (
                    <Link
                      key={adoption.id}
                      to={`/adoptions/${adoption.id}`}
                      className="group h-full bg-card-surface border border-subtle-border rounded-xl shadow-sm hover:shadow-md hover:border-light-outline transition-all overflow-hidden flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-orange"
                    >
                      <div className="relative aspect-[4/3] w-full bg-canvas-bg overflow-hidden">
                        <img
                          src={coverImage}
                          alt={adoption.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                        />
                        <span
                          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${statusStyle.bg} ${statusStyle.text} text-[11px] font-semibold shadow-sm`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                          {statusStyle.label}
                        </span>

                        {adoption.pets.length > 1 && (
                          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-on-surface text-card-surface text-[11px] font-semibold shadow-sm">
                            <span className="material-symbols-outlined text-[14px]">pets</span>+
                            {adoption.pets.length - 1}{' '}
                            {adoption.pets.length - 1 === 1 ? 'pet' : 'pets'}
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="flex flex-col gap-2">
                          <h3 className="font-title text-base font-bold text-light-on-surface group-hover:text-light-primary transition-colors line-clamp-2">
                            {adoption.title}
                          </h3>
                          {mainPet && (
                            <div className="flex flex-wrap gap-1.5">
                              <span className="px-2.5 py-0.5 rounded-full bg-canvas-bg text-light-on-surface-variant text-[11px] font-semibold">
                                {mainPet.specie === 'DOG' ? 'Cachorro' : 'Gato'}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-canvas-bg text-light-on-surface-variant text-[11px] font-semibold">
                                {mainPet.sex === 'MALE' ? 'Macho' : 'Fêmea'}
                              </span>
                              {castrationInfo && (
                                <span
                                  className={`px-2.5 py-0.5 rounded-full ${castrationInfo.style} text-[11px] font-semibold`}
                                >
                                  {castrationInfo.label}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <footer className="pt-2 border-t border-subtle-border flex items-center justify-between gap-1 text-light-on-surface-variant">
                          <span className="text-xs flex items-center gap-1 min-w-0">
                            <span className="material-symbols-outlined text-[15px] shrink-0 text-light-outline">
                              location_on
                            </span>
                            <span className="truncate">
                              {adoption.address.neighborhood}, {adoption.address.city} -{' '}
                              {adoption.address.state}
                            </span>
                          </span>
                          <span className="text-[11px] font-semibold text-light-outline shrink-0">
                            {formatRelativeDate(adoption.createdAt)}
                          </span>
                        </footer>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Paginação */}
            {totalPages > 1 && (
              <nav aria-label="Paginação de anúncios" className="pt-2 flex items-center justify-center">
                <ul className="inline-flex items-center gap-1.5 bg-card-surface border border-subtle-border rounded-xl p-1.5 shadow-sm">
                  <li>
                    <button
                      type="button"
                      disabled={page === 0}
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-light-outline disabled:opacity-40 hover:bg-canvas-bg"
                      aria-label="Página anterior"
                    >
                      <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                    </button>
                  </li>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => setPage(i)}
                        aria-current={page === i ? 'page' : undefined}
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                          page === i
                            ? 'bg-terracotta-orange text-on-terracotta'
                            : 'text-light-on-surface-variant hover:bg-canvas-bg'
                        }`}
                      >
                        {i + 1}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      disabled={page >= totalPages - 1}
                      onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                      className="inline-flex items-center justify-center gap-1 px-3 h-9 rounded-lg text-shelter-indigo disabled:opacity-40 hover:bg-shelter-indigo-tint text-xs font-semibold"
                    >
                      <span>Próxima</span>
                      <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                  </li>
                </ul>
              </nav>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}