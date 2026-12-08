import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/NavBar';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

type TabStatus = 'UP_FOR_ADOPTION' | 'IN_PROGRESS' | 'ADOPTED' | 'CANCELED';

interface InterestItem {
  id: number;
  adopterId?: number;
  adopterName?: string;
  adopterPhone?: string;
  adopterEmail?: string;
  user?: {
    id: number;
    name: string;
    phone?: string;
    email?: string;
  };
}

interface MyAdoptionItem {
  id: number;
  title: string;
  description?: string;
  status: TabStatus;
  createdAt?: string;
  updatedAt?: string;
  publisherId?: number;
  publisherName?: string;
  publisher?: {
    id: number;
    name?: string;
    shelterName?: string;
    email?: string;
  };
  address?: {
    neighborhood?: string;
    city?: string;
    state?: string;
  };
  pets?: {
    id: number;
    name: string;
    photoUrls?: string[];
  }[];
  adopterId?: number;
  adopterName?: string;
  adopter?: {
    id?: number;
    name: string;
    phone?: string;
  } | null;
}

const FALLBACK_PET_IMG =
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80';

function formatDate(iso?: string): string {
  if (!iso) return 'recentemente';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('pt-BR');
}

function getInitials(name?: string): string {
  if (!name) return 'AD';
  return name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function buildWhatsAppUrl(phone?: string, adoptionTitle?: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  const fullPhone = digits.startsWith('55') ? digits : `55${digits}`;
  const text = encodeURIComponent(
    `Olá! Vi seu interesse no anúncio "${adoptionTitle || 'adoção'}" no Adoption Hub. Podemos conversar sobre a adoção?`
  );
  return digits ? `https://wa.me/${fullPhone}?text=${text}` : '#';
}

export default function MyAdoptionsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [adoptions, setAdoptions] = useState<MyAdoptionItem[]>([]);
  const [interestsCountMap, setInterestsCountMap] = useState<Record<number, number>>({});
  const [activeTab, setActiveTab] = useState<TabStatus>('UP_FOR_ADOPTION');
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [drawerAdoption, setDrawerAdoption] = useState<MyAdoptionItem | null>(null);
  const [drawerCandidates, setDrawerCandidates] = useState<InterestItem[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  const loadMyAdoptions = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const currentUserId = user?.userId ?? (user as { id?: number } | null)?.id;
      const currentUserEmail = user?.email?.toLowerCase();

      let mine: MyAdoptionItem[] = [];
      try {
        const meRes = await api.get('/users/me/adoptions', { params: { size: 100 } });
        const rawMe = meRes.data;
        mine = Array.isArray(rawMe) ? rawMe : rawMe?.content || [];
      } catch {
        const res = await api.get('/adoptions', { params: { size: 100 } });
        const raw = res.data;
        const all: MyAdoptionItem[] = Array.isArray(raw) ? raw : raw?.content || [];
        mine = all.filter((item) => {
          const pubId = item.publisherId ?? item.publisher?.id;
          if (currentUserId && pubId) return Number(pubId) === Number(currentUserId);
          if (currentUserEmail && item.publisher?.email) {
            return item.publisher.email.toLowerCase() === currentUserEmail;
          }
          return true;
        });
      }

      setAdoptions(mine);

      const openOnes = mine.filter((a) => a.status === 'UP_FOR_ADOPTION');
      const countEntries = await Promise.all(
        openOnes.map(async (ad) => {
          try {
            const intRes = await api.get(`/adoptions/${ad.id}/interests`);
            const list = Array.isArray(intRes.data) ? intRes.data : [];
            return [ad.id, list.length] as const;
          } catch {
            return [ad.id, 0] as const;
          }
        })
      );
      setInterestsCountMap(Object.fromEntries(countEntries));
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || 'Não foi possível carregar seus anúncios no momento.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyAdoptions();
  }, [loadMyAdoptions]);

  const counts = useMemo(() => {
    return {
      UP_FOR_ADOPTION: adoptions.filter((a) => a.status === 'UP_FOR_ADOPTION').length,
      IN_PROGRESS: adoptions.filter((a) => a.status === 'IN_PROGRESS').length,
      ADOPTED: adoptions.filter((a) => a.status === 'ADOPTED').length,
      CANCELLED: adoptions.filter((a) => a.status === 'CANCELED').length,
    };
  }, [adoptions]);

  const filteredAdoptions = useMemo(
    () => adoptions.filter((item) => item.status === activeTab),
    [adoptions, activeTab]
  );

  const handleOpenDrawer = async (adoption: MyAdoptionItem) => {
    setDrawerAdoption(adoption);
    setDrawerCandidates([]);
    setLoadingCandidates(true);
    try {
      const res = await api.get(`/adoptions/${adoption.id}/interests`);
      const candidates: InterestItem[] = Array.isArray(res.data) ? res.data : [];
      setDrawerCandidates(candidates);
      setInterestsCountMap((prev) => ({ ...prev, [adoption.id]: candidates.length }));
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || 'Não foi possível carregar os interessados.'
      );
    } finally {
      setLoadingCandidates(false);
    }
  };

  const handleAcceptInterest = async (adoptionId: number, interestId: number) => {
    setActionLoadingId(interestId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.patch(`/adoptions/${adoptionId}/interests/${interestId}/accept`);
      setDrawerAdoption(null);
      setSuccessMsg('Adotante selecionado! O anúncio avançou para "Em progresso".');
      setActiveTab('IN_PROGRESS');
      await loadMyAdoptions();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || 'Não foi possível aceitar este adotante.'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectInterest = async (adoptionId: number, interestId: number) => {
    const confirmed = window.confirm(
        'Tem certeza que deseja rejeitar este interessado?'
    );

    if (!confirmed) return;

    setActionLoadingId(interestId);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await api.patch(
          `/adoptions/${adoptionId}/interests/${interestId}/reject`
      );

      setSuccessMsg('Interessado rejeitado com sucesso!');

      // Atualiza a lista de interessados
      setDrawerCandidates((prev) =>
          prev.filter((interest) => interest.id !== interestId)
      );

      // Atualiza a quantidade de interessados
      setInterestsCountMap((prev) => ({
        ...prev,
        [adoptionId]: Math.max((prev[adoptionId] ?? 1) - 1, 0),
      }));
    } catch (err: any) {
      setErrorMsg(
          err?.response?.data?.message ||
          'Não foi possível rejeitar este interessado.'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConcludeAdoption = async (adoptionId: number) => {
    setActionLoadingId(adoptionId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.patch(`/adoptions/${adoptionId}/complete`);
      setSuccessMsg('Adoção concluída com sucesso! Parabéns pela adoção responsável.');
      setActiveTab('ADOPTED');
      await loadMyAdoptions();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || 'Não foi possível concluir a adoção.'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCancelAdoption = async (adoptionId: number, inProgress = false) => {
    const confirmed = window.confirm(
      inProgress
        ? 'Tem certeza que deseja cancelar esta adoção em andamento? O anúncio será encerrado como cancelado.'
        : 'Tem certeza que deseja cancelar este anúncio? Essa ação não pode ser desfeita.'
    );
    if (!confirmed) return;

    setActionLoadingId(adoptionId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.delete(`/adoptions/${adoptionId}`);
      setSuccessMsg(
        inProgress ? 'Adoção em andamento cancelada com sucesso.' : 'Anúncio cancelado com sucesso.'
      );
      await loadMyAdoptions();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || 'Não foi possível cancelar a adoção.'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const getCoverImage = (item: MyAdoptionItem) => {
    const firstPetPhoto = item.pets?.[0]?.photoUrls?.[0];
    return firstPetPhoto || FALLBACK_PET_IMG;
  };

  const formatLocation = (addr?: MyAdoptionItem['address']) => {
    if (!addr) return 'Localização não informada';
    const parts = [addr.neighborhood, addr.city].filter(Boolean).join(', ');
    return addr.state ? `${parts} - ${addr.state}` : parts;
  };

  const resolveCandidateInfo = (interest: InterestItem) => {
    const name =
      interest.adopterName || interest.user?.name || `Interessado #${interest.id}`;
    const phone = interest.adopterPhone || interest.user?.phone || '';
    const email = interest.adopterEmail || interest.user?.email || '';
    return { name, phone, email };
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
        {/* 1. Cabeçalho */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-3xl font-bold text-light-on-surface">
              Meus Anúncios
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Gerencie seus anúncios publicados, acompanhe interessados e conclua adoções.
            </p>
          </div>
          <Link
            to="/adoptions/new"
            className="self-start sm:self-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add
            </span>
            <span>Novo Anúncio</span>
          </Link>
        </div>

        {/* Feedbacks */}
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

        {/* 2. Abas de Status */}
        <div
          role="tablist"
          aria-label="Filtrar meus anúncios por status"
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
            <span>Para adoção</span>
            <span className="px-2 py-0.5 rounded-full bg-status-available-bg text-status-available-text text-[11px] font-bold tabular-nums">
              {counts.UP_FOR_ADOPTION}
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
              {counts.IN_PROGRESS}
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
            <span>Adotados</span>
            <span className="px-2 py-0.5 rounded-full bg-status-adopted-bg text-status-adopted-text text-[11px] font-bold tabular-nums">
              {counts.ADOPTED}
            </span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'CANCELED'}
            onClick={() => setActiveTab('CANCELED')}
            className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'CANCELED'
                ? 'border-terracotta-orange text-light-on-surface'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span>Cancelados</span>
            <span className="px-2 py-0.5 rounded-full bg-status-cancelled-bg text-status-cancelled-text text-[11px] font-bold tabular-nums">
              {counts.CANCELLED}
            </span>
          </button>
        </div>

        {/* 3. Lista de Anúncios */}
        {loading ? (
          <div className="bg-card-surface border border-subtle-border rounded-xl p-10 text-center text-sm text-light-on-surface-variant">
            Carregando seus anúncios...
          </div>
        ) : filteredAdoptions.length === 0 ? (
          <div className="bg-card-surface border border-subtle-border rounded-xl p-10 flex flex-col items-center text-center gap-3">
            <span className="w-12 h-12 rounded-full bg-terracotta-tint text-terracotta-orange flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">pets</span>
            </span>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface">
              Nenhum anúncio nesta aba
            </h2>
            <p className="text-sm text-light-on-surface-variant max-w-md">
              Você ainda não possui anúncios com este status. Que tal cadastrar um pet agora?
            </p>
            {activeTab === 'UP_FOR_ADOPTION' && (
              <Link
                to="/adoptions/new"
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Publicar Anúncio</span>
              </Link>
            )}
          </div>
        ) : (
          <section role="tabpanel" className="flex flex-col gap-4">
            {filteredAdoptions.map((item) => {
              const interestedCount = interestsCountMap[item.id] ?? 0;
              const selectedAdopterName = item.adopter?.name || item.adopterName;

              return (
                <article
                  key={item.id}
                  className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <Link to={`/adoptions/${item.id}`} className="shrink-0">
                      <img
                        src={getCoverImage(item)}
                        alt={item.title}
                        className={`w-28 h-24 sm:w-32 sm:h-24 rounded-lg object-cover border border-subtle-border bg-light-surface-container-low ${
                          item.status === 'CANCELED' ? 'opacity-75' : ''
                        }`}
                      />
                    </Link>

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.status === 'UP_FOR_ADOPTION' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-available-bg text-status-available-text text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-status-available" />
                            Para adoção
                          </span>
                        )}
                        {item.status === 'IN_PROGRESS' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-progress-bg text-status-progress-text text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-status-progress" />
                            Em progresso
                          </span>
                        )}
                        {item.status === 'ADOPTED' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-adopted-bg text-status-adopted-text text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-status-adopted" />
                            Adotado
                          </span>
                        )}
                        {item.status === 'CANCELED' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-cancelled-bg text-status-cancelled-text text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-status-cancelled" />
                            Cancelado
                          </span>
                        )}

                        <span className="text-xs text-light-outline tabular-nums">
                          {item.status === 'ADOPTED'
                            ? `Adoção concluída em ${formatDate(item.updatedAt || item.createdAt)}`
                            : item.status === 'CANCELED'
                            ? `Cancelado em ${formatDate(item.updatedAt || item.createdAt)}`
                            : `Postado em ${formatDate(item.createdAt)}`}
                        </span>
                      </div>

                      <Link
                        to={`/adoptions/${item.id}`}
                        className="font-title text-lg font-bold text-light-on-surface hover:text-terracotta-orange transition-colors truncate"
                      >
                        {item.title}
                      </Link>

                      <p className="text-xs text-light-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-light-outline">
                          location_on
                        </span>
                        {formatLocation(item.address)}
                      </p>
                    </div>
                  </div>

                  {/* Ações específicas por status */}
                  {item.status === 'UP_FOR_ADOPTION' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-subtle-border">
                      <button
                        type="button"
                        onClick={() => handleOpenDrawer(item)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                      >
                        <span>Ver Interessados</span>
                        <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-card-surface text-on-terracotta text-xs font-bold tabular-nums">
                          {interestedCount}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate(`/adoptions/${item.id}`)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-light-on-surface text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                        <span>Visualizar</span>
                      </button>

                      <button
                        type="button"
                        disabled={actionLoadingId === item.id}
                        onClick={() => handleCancelAdoption(item.id, false)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-status-cancelled-bg hover:border-status-cancelled text-status-cancelled-text text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <span>Cancelar Anúncio</span>
                      </button>
                    </div>
                  )}

                  {item.status === 'IN_PROGRESS' && (
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-subtle-border">
                      {selectedAdopterName && (
                        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-status-progress-bg/60 border border-status-progress/20">
                          <span className="w-8 h-8 rounded-full bg-shelter-indigo-tint text-shelter-indigo flex items-center justify-center text-xs font-bold shrink-0">
                            {getInitials(selectedAdopterName)}
                          </span>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-semibold text-status-progress-text">
                              Adotante selecionado
                            </span>
                            <span className="text-xs text-light-on-surface font-semibold">
                              {selectedAdopterName}
                            </span>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={actionLoadingId === item.id}
                        onClick={() => handleConcludeAdoption(item.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-status-available hover:opacity-95 text-white text-sm font-semibold shadow-sm transition-opacity cursor-pointer disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[18px]">task_alt</span>
                        <span>
                          {actionLoadingId === item.id ? 'Concluindo...' : 'Concluir Adoção'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={actionLoadingId === item.id}
                        onClick={() => handleCancelAdoption(item.id, true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-status-cancelled/40 bg-card-surface hover:bg-status-cancelled-bg text-status-cancelled-text text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[16px]">cancel</span>
                        <span>Cancelar Adoção</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* 4. Drawer Lateral "Interessados no Anúncio" */}
      {drawerAdoption && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerAdoption(null);
          }}
        >
          <div className="w-full max-w-md bg-card-surface min-h-screen shadow-xl border-l border-subtle-border flex flex-col justify-between overflow-y-auto">
            <div className="flex flex-col">
              <header className="p-6 border-b border-subtle-border flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-shelter-indigo font-semibold">
                    Candidatos à adoção
                  </span>
                  <h2 id="drawer-title" className="font-headline text-xl font-bold text-light-on-surface">
                    Interessados no Anúncio
                  </h2>
                  <p className="text-xs text-light-on-surface-variant">
                    {drawerAdoption.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerAdoption(null)}
                  aria-label="Fechar painel de interessados"
                  className="w-9 h-9 rounded-full border border-subtle-border flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </header>

              {loadingCandidates ? (
                <div className="p-8 text-center text-sm text-light-on-surface-variant">
                  Carregando interessados...
                </div>
              ) : drawerCandidates.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-[32px] text-light-outline">
                    person_search
                  </span>
                  <p className="text-sm font-semibold text-light-on-surface">
                    Nenhum interessado ainda
                  </p>
                  <p className="text-xs text-light-on-surface-variant">
                    Quando alguém demonstrar interesse neste anúncio, aparecerá aqui.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-subtle-border">
                  {drawerCandidates.map((interest, idx) => {
                    const candidate = resolveCandidateInfo(interest);
                    return (
                      <li key={interest.id} className="p-6 flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                                idx % 2 === 0
                                  ? 'bg-shelter-indigo-tint text-shelter-indigo'
                                  : 'bg-terracotta-tint text-on-terracotta'
                              }`}
                            >
                              {getInitials(candidate.name)}
                            </span>
                            <div className="flex flex-col">
                              <span className="font-title text-base font-semibold text-light-on-surface">
                                {candidate.name}
                              </span>
                              <span className="text-xs text-light-on-surface-variant tabular-nums">
                                {candidate.phone || candidate.email || 'Contato não informado'}
                              </span>
                            </div>
                          </div>

                          {candidate.phone && (
                            <a
                              href={buildWhatsAppUrl(candidate.phone, drawerAdoption.title)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-status-available-bg text-status-available-text border border-status-available/20 text-[11px] font-semibold hover:opacity-90"
                            >
                              <span className="material-symbols-outlined text-[15px]">chat</span>
                              WhatsApp
                            </a>
                          )}
                        </div>

                        <div className="flex gap-2 w-full">

                          {/* Botão Aceitar */}
                          <button
                              type="button"
                              disabled={actionLoadingId === interest.id}
                              onClick={() => handleAcceptInterest(drawerAdoption.id, interest.id)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
    <span className="material-symbols-outlined text-[18px]">
      check_circle
    </span>
                            {actionLoadingId === interest.id ? 'Processando...' : 'Aceitar Adotante'}
                          </button>

                          {/* Botão Rejeitar */}
                          <button
                              type="button"
                              disabled={actionLoadingId === interest.id}
                              onClick={() => handleRejectInterest(drawerAdoption.id, interest.id)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-status-cancelled/40 bg-card-surface hover:bg-status-cancelled-bg text-status-cancelled-text text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                          <span className="material-symbols-outlined text-[18px]">
                            cancel
                          </span>
                            Rejeitar
                          </button>

                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}