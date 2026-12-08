import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/NavBar';
import { useAuth } from '../contexts/AuthContext';
import { adoptionService } from '../services/api';

const STATUS_BADGE: Record<
  string,
  { label: string; bg: string; text: string; dot: string; border: string }
> = {
  UP_FOR_ADOPTION: {
    label: 'Para adoção',
    bg: 'bg-status-available-bg',
    text: 'text-status-available-text',
    dot: 'bg-status-available',
    border: 'border-status-available/20',
  },
  IN_PROGRESS: {
    label: 'Adoção em progresso',
    bg: 'bg-status-progress-bg',
    text: 'text-status-progress-text',
    dot: 'bg-status-progress',
    border: 'border-status-progress/20',
  },
  ADOPTED: {
    label: 'Adotado',
    bg: 'bg-status-adopted-bg',
    text: 'text-status-adopted-text',
    dot: 'bg-status-adopted',
    border: 'border-status-adopted/20',
  },
  CANCELED: {
    label: 'Adoção cancelada',
    bg: 'bg-status-cancelled-bg',
    text: 'text-status-cancelled-text',
    dot: 'bg-status-cancelled',
    border: 'border-status-cancelled/20',
  },
};

const CASTRATION_LABELS: Record<string, string> = {
  CASTRATED: 'Castrado',
  ACCESSIBLE: 'Castração facilitada',
  GUARANTEED: 'Castração garantida',
  NONE: 'Não castrado',
};

function formatDate(iso?: string): string {
  if (!iso) return 'Não informada';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function formatPostedAt(iso?: string): string {
  if (!iso) return 'Publicado recentemente';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Publicado recentemente';
  const diffDays = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
  const timeStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (diffDays <= 0) return `Publicado hoje • ${timeStr}`;
  if (diffDays === 1) return `Publicado há 1 dia • ${timeStr}`;
  return `Publicado há ${diffDays} dias • ${timeStr}`;
}

export default function AdoptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [adoption, setAdoption] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [galleryIndex, setGalleryIndex] = useState(0);
  const [selectedPetIndex, setSelectedPetIndex] = useState(0);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [hasRequestedInterest, setHasRequestedInterest] = useState(false);

  const loadAdoption = async () => {
    if (!id) return;
    setLoading(true);
    setErrorMsg(null);
    setAvatarLoadError(false);
    try {
      const res = await adoptionService.getById(Number(id));
      setAdoption(res.data);
      setGalleryIndex(0);
      setSelectedPetIndex(0);
    } catch {
      setErrorMsg('Não foi possível carregar os detalhes deste anúncio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdoption();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRequestAdoption = async () => {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: `/adoptions/${id}` } });
      return;
    }
    if (!adoption) return;

    setActionLoading(true);
    setActionFeedback(null);
    try {
      await adoptionService.expressInterest(adoption.id);
      setHasRequestedInterest(true);
      setActionFeedback({
        type: 'success',
        text: 'Interesse enviado! O publicador receberá seu contato em breve.',
      });
      await loadAdoption();
    } catch (err: any) {
      const serverMsg =
        err?.response?.data?.message ||
        'Não foi possível registrar seu interesse. Verifique se sua conta é de adotante.';
      setActionFeedback({ type: 'error', text: serverMsg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelInterest = async () => {
    if (!adoption) return;

    setActionLoading(true);
    setActionFeedback(null);

    try {
      await adoptionService.adopterCancel(adoption.id);
      setHasRequestedInterest(false);
      setActionFeedback({
        type: 'success',
        text: 'Seu pedido de adoção foi cancelado.',
      });
      await loadAdoption();
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'Não foi possível cancelar o pedido.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body">
        <Navbar />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-6 flex flex-col gap-6">
          <div className="h-6 w-64 bg-card-surface rounded animate-pulse" />
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="w-full lg:w-[65%] h-[480px] bg-card-surface border border-subtle-border rounded-xl animate-pulse" />
            <div className="w-full lg:w-[35%] h-[320px] bg-card-surface border border-subtle-border rounded-xl animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (errorMsg || !adoption) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body">
        <Navbar />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12 text-center">
          <div className="bg-card-surface border border-subtle-border rounded-xl p-8 max-w-md mx-auto flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[40px] text-status-cancelled">
              error
            </span>
            <h1 className="font-headline text-xl font-bold">
              {errorMsg || 'Anúncio não encontrado'}
            </h1>
            <Link
              to="/"
              className="mt-2 px-4 py-2 rounded-lg bg-terracotta-orange text-on-terracotta text-sm font-semibold"
            >
              Voltar para a vitrine
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const pets: any[] = Array.isArray(adoption.pets) ? adoption.pets : [];
  const allPhotos: { url: string; alt: string }[] = pets.flatMap((pet) =>
    (pet.photoUrls || []).map((url: string, idx: number) => ({
      url,
      alt: `${pet.name || 'Pet'} - foto ${idx + 1}`,
    }))
  );
  if (allPhotos.length === 0) {
    allPhotos.push({
      url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1000&q=80',
      alt: adoption.title,
    });
  }

  const currentPhoto = allPhotos[galleryIndex % allPhotos.length];
  const currentPet = pets[selectedPetIndex] || pets[0];
  const statusInfo = STATUS_BADGE[adoption.status] || STATUS_BADGE.UP_FOR_ADOPTION;

  const publisherObj = adoption.publisher || adoption.owner || adoption.user || {};
  const publisherName =
    publisherObj.shelterName ||
    publisherObj.name ||
    adoption.publisherName ||
    adoption.ownerName ||
    'Publicador';
  const rawRole = String(
    publisherObj.role || adoption.publisherRole || adoption.ownerRole || ''
  ).toUpperCase();
  const publisherId =
    publisherObj.id || adoption.publisherId || adoption.ownerId || adoption.shelterId;
  const isShelter =
    rawRole.includes('SHELTER') ||
    Boolean(publisherObj.cnpj || adoption.shelterCnpj || adoption.shelterId);

  const publisherPhoto =
    publisherObj.photoUrl ||
    (Array.isArray(publisherObj.photoUrls) ? publisherObj.photoUrls[0] : '') ||
    adoption.publisherPhotoUrl ||
    '';

  const publisherInitials = publisherName
    .split(' ')
    .slice(0, 2)
    .map((n: string) => n[0])
    .join('')
    .toUpperCase();

  // Verificação robusta do proprietário (por ID, email ou nome do usuário logado)
  const loggedUserId = (user as any)?.userId ?? (user as any)?.id ?? (user as any)?.sub;
  const loggedEmail = user?.email?.toLowerCase().trim();
  const publisherEmail = (publisherObj.email || adoption.publisherEmail || '')
    .toLowerCase()
    .trim();
  const loggedName = (user?.name || (user as any)?.shelterName || '').toLowerCase().trim();

  const isOwner = Boolean(
    isAuthenticated &&
      user &&
      ((loggedUserId != null &&
        publisherId != null &&
        Number(loggedUserId) === Number(publisherId)) ||
        (loggedEmail && publisherEmail && loggedEmail === publisherEmail) ||
        (loggedName &&
          publisherName &&
          loggedName === publisherName.toLowerCase().trim()))
  );

  const petSpecie = currentPet?.petType || currentPet?.specie;
  const petSex = currentPet?.genre || currentPet?.sex;
  const petBirth = currentPet?.birth || currentPet?.birthDate;
  const petEstimated = currentPet?.estimatedBirth ?? currentPet?.estimatedBirthDate;
  const petCastration = currentPet?.castration || currentPet?.castrationStatus;
  const generalTraits: string[] =
    currentPet?.generalTraits || currentPet?.generalCharacteristics || [];
  const specificTraits: string[] =
    currentPet?.dogTraits ||
    currentPet?.catTraits ||
    currentPet?.specificTraits ||
    currentPet?.specificCharacteristics ||
    [];
  const vaccinations: any[] = currentPet?.vaccinations || [];

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-6 flex flex-col gap-6">
        <nav
          aria-label="Navegação estrutural"
          className="flex flex-wrap items-center gap-1.5 text-xs text-light-on-surface-variant"
        >
          <Link to="/" className="text-shelter-indigo hover:underline">
            Início
          </Link>
          {adoption.address?.state && (
            <>
              <span className="material-symbols-outlined text-[16px] text-light-outline">
                chevron_right
              </span>
              <span>{adoption.address.state}</span>
            </>
          )}
          {adoption.address?.city && (
            <>
              <span className="material-symbols-outlined text-[16px] text-light-outline">
                chevron_right
              </span>
              <span>{adoption.address.city}</span>
            </>
          )}
          <span className="material-symbols-outlined text-[16px] text-light-outline">
            chevron_right
          </span>
          <span className="text-light-on-surface font-medium">{adoption.title}</span>
        </nav>

        <div className="flex flex-col lg:flex-row items-start gap-6">
          <div className="w-full lg:w-[65%] flex flex-col gap-6">
            <section
              aria-label="Galeria de fotos do anúncio"
              className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-4 flex flex-col gap-3"
            >
              <div className="relative aspect-[16/10] w-full bg-canvas-bg rounded-lg overflow-hidden">
                <img
                  src={currentPhoto.url}
                  alt={currentPhoto.alt}
                  className="w-full h-full object-cover"
                />
                {allPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Foto anterior"
                      onClick={() =>
                        setGalleryIndex((prev) => (prev - 1 + allPhotos.length) % allPhotos.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card-surface/90 border border-subtle-border text-light-on-surface shadow-sm hover:bg-card-surface flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[22px]">chevron_left</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Próxima foto"
                      onClick={() => setGalleryIndex((prev) => (prev + 1) % allPhotos.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card-surface/90 border border-subtle-border text-light-on-surface shadow-sm hover:bg-card-surface flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[22px]">chevron_right</span>
                    </button>
                  </>
                )}
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-light-on-surface/80 text-card-surface text-[11px] font-semibold tabular-nums">
                  {galleryIndex + 1} / {allPhotos.length}
                </span>
              </div>

              {allPhotos.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {allPhotos.map((photo, idx) => (
                    <button
                      key={`${photo.url}-${idx}`}
                      type="button"
                      onClick={() => setGalleryIndex(idx)}
                      className={`w-24 h-[72px] shrink-0 rounded-lg overflow-hidden cursor-pointer ${
                        idx === galleryIndex
                          ? 'border-2 border-terracotta-orange'
                          : 'border border-subtle-border hover:border-light-outline'
                      }`}
                    >
                      <img src={photo.url} alt={photo.alt} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section
              aria-labelledby="about-heading"
              className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${statusInfo.bg} ${statusInfo.text} border ${statusInfo.border} text-[11px] font-semibold`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                    {statusInfo.label}
                  </span>
                  <span className="text-xs text-light-outline tabular-nums">
                    {formatPostedAt(adoption.postedAt || adoption.createdAt)}
                  </span>
                </div>
                <h1
                  id="about-heading"
                  className="font-headline text-2xl font-bold text-light-on-surface mt-1"
                >
                  {adoption.title}
                </h1>
              </div>

              <div className="border-t border-subtle-border pt-4">
                <h2 className="font-title text-base font-bold text-light-on-surface mb-2">
                  Sobre o Anúncio
                </h2>
                <p className="text-sm text-light-on-surface-variant whitespace-pre-line leading-relaxed">
                  {adoption.description}
                </p>
              </div>
            </section>

            {currentPet && (
              <section
                aria-labelledby="pets-heading"
                className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 flex flex-col gap-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-subtle-border pb-4">
                  <h2
                    id="pets-heading"
                    className="font-headline text-xl font-bold text-light-on-surface"
                  >
                    Pets deste Anúncio ({pets.length})
                  </h2>

                  {pets.length > 1 && (
                    <div
                      role="tablist"
                      aria-label="Selecionar pet do anúncio"
                      className="inline-flex flex-wrap items-center gap-1.5 bg-canvas-bg p-1 rounded-lg border border-subtle-border"
                    >
                      {pets.map((p, idx) => {
                        const pSex = (p.genre || p.sex) === 'MALE' ? 'Macho' : 'Fêmea';
                        const isSelected = idx === selectedPetIndex;
                        return (
                          <button
                            key={p.id || idx}
                            role="tab"
                            type="button"
                            aria-selected={isSelected}
                            onClick={() => setSelectedPetIndex(idx)}
                            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-card-surface text-light-on-surface shadow-sm'
                                : 'text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            {p.name} • {pSex}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-6">
                  <div>
                    <h3 className="font-title text-base font-bold text-light-on-surface mb-3">
                      Ficha Técnica — {currentPet.name}
                    </h3>
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div className="bg-canvas-bg border border-subtle-border rounded-lg p-4">
                        <dt className="text-[11px] font-semibold text-light-outline">Espécie</dt>
                        <dd className="text-sm text-light-on-surface font-semibold mt-0.5">
                          {petSpecie === 'CAT' ? 'Gato' : 'Cachorro'}
                        </dd>
                      </div>
                      <div className="bg-canvas-bg border border-subtle-border rounded-lg p-4">
                        <dt className="text-[11px] font-semibold text-light-outline">Raça</dt>
                        <dd className="text-sm text-light-on-surface font-semibold mt-0.5">
                          {currentPet.breed || currentPet.dogBreed || currentPet.catBreed || 'SRD'}
                        </dd>
                      </div>
                      <div className="bg-canvas-bg border border-subtle-border rounded-lg p-4">
                        <dt className="text-[11px] font-semibold text-light-outline">Sexo</dt>
                        <dd className="text-sm text-light-on-surface font-semibold mt-0.5">
                          {petSex === 'MALE' ? 'Macho' : 'Fêmea'}
                        </dd>
                      </div>
                      <div className="bg-canvas-bg border border-subtle-border rounded-lg p-4">
                        <dt className="text-[11px] font-semibold text-light-outline">Peso</dt>
                        <dd className="text-sm text-light-on-surface font-semibold mt-0.5 tabular-nums">
                          {currentPet.weight ? `${currentPet.weight} kg` : 'Não informado'}
                        </dd>
                      </div>
                      <div className="bg-canvas-bg border border-subtle-border rounded-lg p-4">
                        <dt className="text-[11px] font-semibold text-light-outline">
                          Data de nascimento
                        </dt>
                        <dd className="text-sm text-light-on-surface font-semibold mt-0.5 tabular-nums flex flex-wrap items-center gap-1.5">
                          <span>{formatDate(petBirth)}</span>
                          {petEstimated && (
                            <span className="px-2 py-0.5 rounded-full bg-status-progress-bg text-status-progress-text text-[11px] font-semibold">
                              Data estimada
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="bg-canvas-bg border border-subtle-border rounded-lg p-4">
                        <dt className="text-[11px] font-semibold text-light-outline">Castração</dt>
                        <dd className="text-sm text-shelter-indigo font-semibold mt-0.5">
                          {CASTRATION_LABELS[petCastration] || petCastration || 'Não informado'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {(generalTraits.length > 0 || specificTraits.length > 0) && (
                    <div className="flex flex-col gap-4 border-t border-subtle-border pt-4">
                      <h3 className="font-title text-base font-bold text-light-on-surface">
                        Personalidade e Características
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {generalTraits.length > 0 && (
                          <div className="flex flex-col gap-2">
                            <span className="text-xs font-semibold text-light-on-surface-variant">
                              Características gerais
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {generalTraits.map((trait) => (
                                <span
                                  key={trait}
                                  className="px-3 py-1 rounded-full bg-terracotta-tint text-on-terracotta text-[11px] font-semibold"
                                >
                                  {trait}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {specificTraits.length > 0 && (
                          <div className="flex flex-col gap-2">
                            <span className="text-xs font-semibold text-light-on-surface-variant">
                              Características específicas
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {specificTraits.map((trait) => (
                                <span
                                  key={trait}
                                  className="px-3 py-1 rounded-full bg-shelter-indigo-tint text-shelter-indigo text-[11px] font-semibold"
                                >
                                  {trait}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 border-t border-subtle-border pt-4">
                    <h3 className="font-title text-base font-bold text-light-on-surface">
                      Carteira de Vacinação
                    </h3>
                    {vaccinations.length === 0 ? (
                      <p className="text-sm text-light-on-surface-variant">
                        Nenhuma vacina registrada neste anúncio.
                      </p>
                    ) : (
                      <div className="overflow-x-auto border border-subtle-border rounded-lg">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-canvas-bg border-b border-subtle-border">
                            <tr>
                              <th className="px-4 py-2.5 text-xs font-semibold text-light-on-surface">
                                Vacina
                              </th>
                              <th className="px-4 py-2.5 text-xs font-semibold text-light-on-surface">
                                Data de Aplicação
                              </th>
                              <th className="px-4 py-2.5 text-xs font-semibold text-light-on-surface">
                                Próxima Dose
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-subtle-border">
                            {vaccinations.map((v, idx) => {
                              const vaccineLabel =
                                v.vaccineName || v.vaccine?.name || v.name || 'Vacina';
                              const appliedDate = v.appliedAt || v.applicationDate;
                              const nextDose = v.nextDoseAt || v.nextDoseDate;

                              return (
                                <tr key={v.id || idx}>
                                  <td className="px-4 py-2.5 text-sm text-light-on-surface font-medium">
                                    {vaccineLabel}
                                  </td>
                                  <td className="px-4 py-2.5 text-sm text-light-on-surface-variant tabular-nums">
                                    {formatDate(appliedDate)}
                                  </td>
                                  <td className="px-4 py-2.5 text-sm text-light-on-surface-variant tabular-nums">
                                    {nextDose ? formatDate(nextDose) : '—'}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>

          <aside
            aria-label="Ações de adoção e dados do publicador"
            className="w-full lg:w-[35%] lg:sticky lg:top-[96px] flex flex-col gap-4"
          >
            <div className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 flex flex-col gap-4">
              <div className="flex items-start gap-4">
                {publisherPhoto && !avatarLoadError ? (
                  <img
                    src={publisherPhoto}
                    alt={publisherName}
                    onError={() => setAvatarLoadError(true)}
                    className="w-12 h-12 rounded-full object-cover border border-subtle-border shrink-0 bg-canvas-bg"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-shelter-indigo-tint text-shelter-indigo flex items-center justify-center shrink-0 font-headline text-base font-bold">
                    {publisherInitials || 'AH'}
                  </div>
                )}

                <div className="flex flex-col gap-1 min-w-0">
                  {publisherId ? (
                    <Link
                      to={`/shelters/${publisherId}`}
                      className="font-title text-base font-bold text-light-on-surface hover:text-shelter-indigo hover:underline transition-colors"
                    >
                      {publisherName}
                    </Link>
                  ) : (
                    <h2 className="font-title text-base font-bold text-light-on-surface">
                      {publisherName}
                    </h2>
                  )}

                  {isShelter ? (
                    <span className="self-start inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-shelter-indigo-tint text-shelter-indigo border border-shelter-indigo/20 text-[11px] font-semibold">
                      <span className="material-symbols-outlined text-[14px]">verified</span>
                      Abrigo Verificado
                    </span>
                  ) : (
                    <span className="self-start inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-canvas-bg text-light-on-surface-variant border border-subtle-border text-[11px] font-semibold">
                      Protetor Independente
                    </span>
                  )}
                </div>
              </div>

              {adoption.address && (
                <div className="pt-3 border-t border-subtle-border flex items-center gap-1.5 text-light-on-surface-variant text-sm">
                  <span className="material-symbols-outlined text-[18px] text-light-outline">
                    location_on
                  </span>
                  <span>
                    {adoption.address.neighborhood}, {adoption.address.city} -{' '}
                    {adoption.address.state}
                  </span>
                </div>
              )}

              {publisherId && (
                <Link
                  to={`/shelters/${publisherId}`}
                  className="mt-1 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-shelter-indigo text-shelter-indigo hover:bg-shelter-indigo-tint text-xs font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">storefront</span>
                  <span>
                    {isShelter
                      ? 'Ver perfil e pets deste abrigo'
                      : 'Ver perfil e anúncios do publicador'}
                  </span>
                </Link>
              )}
            </div>

            {isOwner ? (
              <div className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 flex flex-col gap-3">
                <h2 className="font-title text-lg font-bold text-light-on-surface">
                  Este anúncio é seu
                </h2>
                <p className="text-xs text-light-on-surface-variant">
                  Edite as informações do anúncio ou acompanhe os interessados no seu painel.
                </p>
                {adoption.status === 'UP_FOR_ADOPTION' && (
                  <Link
                    to={`/adoptions/${adoption.id}/edit`}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                    Editar Anúncio
                  </Link>
                )}
                <Link
                  to="/my-adoptions"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-shelter-indigo hover:opacity-95 text-white text-sm font-semibold shadow-sm"
                >
                  Gerenciar em Meus Anúncios
                </Link>
              </div>
            ) : hasRequestedInterest || adoption.status === 'IN_PROGRESS' ? (
              <div className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-light-outline">
                    Status do pedido
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-progress-bg text-status-progress-text border border-status-progress/20 text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-progress" />
                    Adoção em progresso
                  </span>
                </div>
                <p className="text-xs text-light-on-surface-variant">
                  Este anúncio está com processo de adoção em andamento. Caso você tenha enviado o
                  pedido, pode cancelar abaixo.
                </p>
                {hasRequestedInterest && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={handleCancelInterest}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-status-cancelled bg-card-surface hover:bg-status-cancelled-bg text-status-cancelled-text text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                    {actionLoading ? 'Cancelando...' : 'Cancelar meu pedido'}
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-6 flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-lg font-bold text-light-on-surface">
                    Interessado em adotar?
                  </h2>
                  <p className="text-xs text-light-on-surface-variant">
                    Envie seu interesse ao publicador para iniciar a entrevista de adoção
                    responsável.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={actionLoading || adoption.status !== 'UP_FOR_ADOPTION'}
                  onClick={handleRequestAdoption}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[20px]">favorite</span>
                  {actionLoading
                    ? 'Enviando...'
                    : adoption.status === 'UP_FOR_ADOPTION'
                    ? 'Quero Adotar'
                    : 'Indisponível para adoção'}
                </button>

                <p className="text-xs text-light-outline text-center">
                  Adoção gratuita e acompanhada pelo publicador.
                </p>
              </div>
            )}

            {actionFeedback && (
              <div
                className={`rounded-xl p-4 text-xs font-semibold border ${
                  actionFeedback.type === 'success'
                    ? 'bg-status-available-bg text-status-available-text border-status-available/30'
                    : 'bg-status-cancelled-bg text-status-cancelled-text border-status-cancelled/30'
                }`}
              >
                {actionFeedback.text}
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}