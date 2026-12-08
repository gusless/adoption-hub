import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/NavBar';
import { api } from '../services/api';

type ShelterTab = 'UP_FOR_ADOPTION' | 'IN_PROGRESS' | 'ADOPTED';

interface ShelterAdoptionItem {
  id: number;
  title: string;
  status: 'UP_FOR_ADOPTION' | 'IN_PROGRESS' | 'ADOPTED' | 'CANCELED';
  createdAt?: string;
  updatedAt?: string;
  publisherId?: number;
  publisherName?: string;
  publisherRole?: string;
  publisherPhone?: string;
  publisherPhotoUrl?: string;
  publisher?: {
    id: number;
    name?: string;
    shelterName?: string;
    cnpj?: string;
    phone?: string;
    photoUrl?: string;
    photoUrls?: string[];
    role?: string;
    address?: {
      neighborhood?: string;
      city?: string;
      state?: string;
    };
  };
  address?: {
    neighborhood?: string;
    city?: string;
    state?: string;
  };
  pets?: {
    id: number;
    name: string;
    specie?: 'DOG' | 'CAT';
    petType?: 'DOG' | 'CAT';
    sex?: 'MALE' | 'FEMALE';
    genre?: 'MALE' | 'FEMALE';
    castrationStatus?: string;
    castration?: string;
    photoUrls?: string[];
  }[];
}

const FALLBACK_BANNER =
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1400&q=80';
const FALLBACK_PET_IMG =
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80';

function getInitials(name?: string): string {
  if (!name) return 'AB';
  return name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function formatCnpj(cnpj?: string): string {
  if (!cnpj) return '';
  const digits = cnpj.replace(/\D/g, '');
  if (digits.length !== 14) return cnpj;
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

function formatRelativeDate(iso?: string): string {
  if (!iso) return 'Recente';
  const created = new Date(iso);
  if (Number.isNaN(created.getTime())) return iso;
  const diffDays = Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Publicado hoje';
  if (diffDays === 1) return 'Há 1 dia';
  return `Há ${diffDays} dias`;
}

function formatShortDate(iso?: string): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function formatCastration(status?: string): string {
  switch (status) {
    case 'CASTRATED':
      return 'Castrado';
    case 'ACCESSIBLE':
      return 'Castração facilitada';
    case 'GUARANTEED':
      return 'Castração garantida';
    case 'NONE':
      return 'Não castrado';
    default:
      return '';
  }
}

export default function ShelterProfilePage() {
  const { id } = useParams<{ id: string }>();
  const publisherId = Number(id);

  const [adoptions, setAdoptions] = useState<ShelterAdoptionItem[]>([]);
  const [shelterExtra, setShelterExtra] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<ShelterTab>('UP_FOR_ADOPTION');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfileData() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const [adRes, shelterRes] = await Promise.all([
          api.get('/adoptions', {
            params: {
              size: 100,
              ...(Number.isFinite(publisherId) ? { publisherId } : {}),
            },
          }),
          Number.isFinite(publisherId)
            ? api.get(`/shelters/${publisherId}`).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (!active) return;

        const raw = adRes.data;
        const all: ShelterAdoptionItem[] = Array.isArray(raw) ? raw : raw?.content || [];
        const filtered = Number.isFinite(publisherId)
          ? all.filter((item) => {
              const itemPubId = item.publisherId ?? item.publisher?.id;
              return itemPubId === publisherId;
            })
          : all;

        setAdoptions(filtered);
        if (shelterRes?.data) {
          setShelterExtra(shelterRes.data);
        }
      } catch (err: any) {
        if (!active) return;
        setErrorMsg(
          err?.response?.data?.message || 'Não foi possível carregar o perfil do publicador.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfileData();
    return () => {
      active = false;
    };
  }, [publisherId]);

  const publisherInfo = useMemo(() => {
    const firstAd = adoptions[0];
    const fromAdObj = adoptions.find((a) => a.publisher)?.publisher;
    const base = shelterExtra || fromAdObj || {};
    const firstAddress = base.address || adoptions.find((a) => a.address)?.address;

    const rawRole = String(
      base.role || firstAd?.publisherRole || fromAdObj?.role || ''
    ).toUpperCase();
    const isShelter =
      rawRole.includes('SHELTER') || Boolean(base.cnpj || shelterExtra?.cnpj);

    const name =
      base.shelterName ||
      base.name ||
      firstAd?.publisherName ||
      `Publicador #${id}`;
    const cnpj = isShelter && base.cnpj ? formatCnpj(base.cnpj) : '';
    const phone = base.phone || firstAd?.publisherPhone || '';
    const avatarPhoto =
      base.photoUrl ||
      firstAd?.publisherPhotoUrl ||
      (Array.isArray(base.photoUrls) ? base.photoUrls[0] : '') ||
      '';
    const bannerPhoto = isShelter
      ? (Array.isArray(base.photoUrls) && base.photoUrls[0]) ||
        base.photoUrl ||
        firstAd?.publisherPhotoUrl ||
        FALLBACK_BANNER
      : '';
    const locationText = firstAddress
      ? `${[firstAddress.neighborhood, firstAddress.city].filter(Boolean).join(', ')}${
          firstAddress.state ? ` - ${firstAddress.state}` : ''
        }`
      : 'Localização não informada';

    return { isShelter, name, cnpj, phone, avatarPhoto, bannerPhoto, locationText };
  }, [adoptions, shelterExtra, id]);

  const counts = useMemo(() => {
    const availableAds = adoptions.filter((a) => a.status === 'UP_FOR_ADOPTION');
    const availablePetsCount = availableAds.reduce(
      (sum, ad) => sum + (ad.pets?.length || 1),
      0
    );
    const inProgressAds = adoptions.filter((a) => a.status === 'IN_PROGRESS');
    const adoptedAds = adoptions.filter((a) => a.status === 'ADOPTED');

    return {
      availableAdsCount: availableAds.length,
      availablePetsCount,
      inProgressAdsCount: inProgressAds.length,
      adoptedAdsCount: adoptedAds.length,
    };
  }, [adoptions]);

  const visibleAdoptions = useMemo(
    () => adoptions.filter((item) => item.status === activeTab),
    [adoptions, activeTab]
  );

  const whatsappUrl = useMemo(() => {
    const digits = publisherInfo.phone.replace(/\D/g, '');
    if (!digits) return null;
    const fullPhone = digits.startsWith('55') ? digits : `55${digits}`;
    const text = encodeURIComponent(
      publisherInfo.isShelter
        ? `Olá, ${publisherInfo.name}! Vi o perfil de vocês no Adoption Hub e gostaria de saber mais sobre os pets para adoção.`
        : `Olá, ${publisherInfo.name}! Vi seus anúncios no Adoption Hub e gostaria de saber mais sobre os pets para adoção.`
    );
    return `https://wa.me/${fullPhone}?text=${text}`;
  }, [publisherInfo]);

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-8">
        {loading ? (
          <div className="bg-card-surface border border-subtle-border rounded-xl p-12 text-center text-sm text-light-on-surface-variant">
            Carregando perfil...
          </div>
        ) : errorMsg ? (
          <div className="p-4 rounded-xl bg-status-cancelled-bg border border-status-cancelled/30 text-status-cancelled-text text-sm font-medium">
            {errorMsg}
          </div>
        ) : (
          <>
            {/* 1. Cabeçalho do Perfil */}
            <section
              aria-labelledby="publisher-profile-name"
              className="bg-card-surface border border-subtle-border rounded-xl shadow-sm overflow-hidden"
            >
              {/* Foto de capa APENAS para abrigos/ONGs */}
              {publisherInfo.isShelter && (
                <div className="relative h-48 sm:h-60 w-full bg-light-surface-container-low overflow-hidden">
                  <img
                    src={publisherInfo.bannerPhoto}
                    alt={publisherInfo.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Corpo do cabeçalho */}
              <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Avatar em destaque (com foto do usuário ou iniciais) */}
                  {publisherInfo.avatarPhoto ? (
                    <img
                      src={publisherInfo.avatarPhoto}
                      alt={publisherInfo.name}
                      className={`${
                        publisherInfo.isShelter ? '-mt-14 sm:-mt-16' : ''
                      } w-24 h-24 rounded-full object-cover border-4 border-card-surface shadow-md shrink-0 bg-canvas-bg`}
                    />
                  ) : (
                    <div
                      className={`${
                        publisherInfo.isShelter ? '-mt-14 sm:-mt-16' : ''
                      } w-24 h-24 rounded-full bg-shelter-indigo text-on-shelter-indigo border-4 border-card-surface shadow-md flex items-center justify-center font-headline text-2xl font-bold shrink-0`}
                    >
                      {getInitials(publisherInfo.name)}
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1
                        id="publisher-profile-name"
                        className="font-headline text-2xl font-bold text-light-on-surface"
                      >
                        {publisherInfo.name}
                      </h1>

                      {publisherInfo.isShelter ? (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-shelter-indigo-tint text-shelter-indigo border border-shelter-indigo/20 text-[11px] font-semibold"
                        >
                          <span className="material-symbols-outlined text-[15px]">verified</span>
                          <span>Abrigo Verificado / ONG</span>
                        </span>
                      ) : (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-canvas-bg text-light-on-surface-variant border border-subtle-border text-[11px] font-semibold"
                        >
                          <span className="material-symbols-outlined text-[15px]">person</span>
                          <span>Protetor Independente</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-light-on-surface-variant">
                      <span className="text-sm flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-light-outline">
                          location_on
                        </span>
                        {publisherInfo.locationText}
                      </span>
                      {publisherInfo.cnpj && (
                        <span className="font-mono text-xs text-light-outline tabular-nums">
                          CNPJ {publisherInfo.cnpj}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Indicadores rápidos + botão WhatsApp */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-subtle-border">
                  <div className="flex items-center gap-4">
                    <div className="bg-canvas-bg border border-subtle-border rounded-lg px-4 py-2.5 text-center">
                      <span className="block font-headline text-xl font-bold text-light-on-surface tabular-nums">
                        {counts.availablePetsCount}
                      </span>
                      <span className="text-[11px] font-semibold text-light-on-surface-variant">
                        pets disponíveis
                      </span>
                    </div>
                    <div className="bg-canvas-bg border border-subtle-border rounded-lg px-4 py-2.5 text-center">
                      <span className="block font-headline text-xl font-bold text-shelter-indigo tabular-nums">
                        {counts.adoptedAdsCount}
                      </span>
                      <span className="text-[11px] font-semibold text-light-on-surface-variant">
                        adoções realizadas
                      </span>
                    </div>
                  </div>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-status-available-text hover:opacity-95 text-white text-sm font-semibold shadow-sm transition-opacity"
                    >
                      <span className="material-symbols-outlined text-[20px]">chat</span>
                      <span>Entrar em contato via WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </section>

            {/* 2. Vitrine de Anúncios do Publicador */}
            <section aria-label="Vitrine de anúncios do publicador" className="flex flex-col gap-6">
              <div
                role="tablist"
                aria-label="Filtrar anúncios do publicador"
                className="flex items-center gap-2 overflow-x-auto border-b border-subtle-border pb-px"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'UP_FOR_ADOPTION'}
                  onClick={() => setActiveTab('UP_FOR_ADOPTION')}
                  className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === 'UP_FOR_ADOPTION'
                      ? 'border-terracotta-orange text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span>Disponíveis para adoção</span>
                  <span className="px-2 py-0.5 rounded-full bg-status-available-bg text-status-available-text text-[11px] font-bold tabular-nums">
                    {counts.availableAdsCount}
                  </span>
                </button>

                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'IN_PROGRESS'}
                  onClick={() => setActiveTab('IN_PROGRESS')}
                  className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === 'IN_PROGRESS'
                      ? 'border-terracotta-orange text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span>Em progresso</span>
                  <span className="px-2 py-0.5 rounded-full bg-status-progress-bg text-status-progress-text text-[11px] font-bold tabular-nums">
                    {counts.inProgressAdsCount}
                  </span>
                </button>

                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'ADOPTED'}
                  onClick={() => setActiveTab('ADOPTED')}
                  className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === 'ADOPTED'
                      ? 'border-terracotta-orange text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span>Já adotados</span>
                  <span className="px-2 py-0.5 rounded-full bg-status-adopted-bg text-status-adopted-text text-[11px] font-bold tabular-nums">
                    {counts.adoptedAdsCount}
                  </span>
                </button>
              </div>

              {visibleAdoptions.length === 0 ? (
                <div className="bg-card-surface border border-subtle-border rounded-xl p-10 text-center flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-[32px] text-light-outline">
                    pets
                  </span>
                  <p className="text-sm font-semibold text-light-on-surface">
                    Nenhum anúncio nesta categoria
                  </p>
                  <p className="text-xs text-light-on-surface-variant">
                    Este publicador ainda não possui anúncios listados com este status.
                  </p>
                </div>
              ) : (
                <div
                  role="tabpanel"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
                >
                  {visibleAdoptions.map((item) => {
                    const firstPet = item.pets?.[0];
                    const extraPetsCount = (item.pets?.length || 1) - 1;
                    const coverImg = firstPet?.photoUrls?.[0] || FALLBACK_PET_IMG;
                    const petSpecie = firstPet?.specie || firstPet?.petType;
                    const petSex = firstPet?.sex || firstPet?.genre;
                    const petCast = firstPet?.castrationStatus || firstPet?.castration;
                    const locationLabel = item.address
                      ? `${[item.address.neighborhood, item.address.city].filter(Boolean).join(', ')}${
                          item.address.state ? ` - ${item.address.state}` : ''
                        }`
                      : publisherInfo.locationText;

                    return (
                      <Link
                        key={item.id}
                        to={`/adoptions/${item.id}`}
                        className="group h-full bg-card-surface border border-subtle-border rounded-xl shadow-sm hover:shadow-md hover:border-light-outline transition-all overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-[4/3] w-full bg-light-surface-container-low overflow-hidden">
                          <img
                            src={coverImg}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                          />

                          {item.status === 'UP_FOR_ADOPTION' && (
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-available-bg text-status-available-text text-[11px] font-semibold shadow-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-status-available" />
                              Para adoção
                            </span>
                          )}
                          {item.status === 'IN_PROGRESS' && (
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-progress-bg text-status-progress-text text-[11px] font-semibold shadow-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-status-progress" />
                              Em progresso
                            </span>
                          )}
                          {item.status === 'ADOPTED' && (
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-adopted-bg text-status-adopted-text text-[11px] font-semibold shadow-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-status-adopted" />
                              Adotado
                            </span>
                          )}

                          {extraPetsCount > 0 && (
                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-on-surface text-card-surface text-[11px] font-semibold shadow-sm">
                              <span className="material-symbols-outlined text-[14px]">pets</span>+
                              {extraPetsCount} {extraPetsCount === 1 ? 'pet' : 'pets'}
                            </span>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="flex flex-col gap-2">
                            <h2 className="font-title text-base font-bold text-light-on-surface group-hover:text-light-primary transition-colors">
                              {item.title}
                            </h2>

                            {firstPet && (
                              <div className="flex flex-wrap gap-1.5">
                                {petSpecie && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant text-[11px] font-semibold">
                                    {petSpecie === 'DOG' ? 'Cachorro' : 'Gato'}
                                  </span>
                                )}
                                {petSex && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant text-[11px] font-semibold">
                                    {petSex === 'FEMALE' ? 'Fêmea' : 'Macho'}
                                  </span>
                                )}
                                {petCast && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-shelter-indigo-tint text-shelter-indigo text-[11px] font-semibold">
                                    {formatCastration(petCast)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <footer className="pt-2.5 border-t border-subtle-border flex items-center justify-between text-light-outline text-xs">
                            <span className="truncate">{locationLabel}</span>
                            <span className="shrink-0 ml-2">
                              {item.status === 'ADOPTED'
                                ? `Adotado em ${formatShortDate(item.updatedAt || item.createdAt)}`
                                : formatRelativeDate(item.createdAt)}
                            </span>
                          </footer>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}