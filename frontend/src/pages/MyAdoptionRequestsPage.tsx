import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/NavBar';
import { api } from '../services/api';

type AdoptionStatus =
  | 'UP_FOR_ADOPTION'
  | 'IN_PROGRESS'
  | 'ADOPTED'
  | 'CANCELED';

type InterestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELED';

type FilterTab = 'ACTIVE' | 'PENDING' | 'ACCEPTED' | 'CLOSED';

interface Adoption {
  id: number;
  title: string;
  description?: string;
  status: AdoptionStatus;
  createdAt?: string;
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
  publisherName?: string;
  publisher?: {
    name?: string;
    shelterName?: string;
  };
}

interface AdoptionRequest {
  id: number;
  createdAt?: string;
  status?: InterestStatus;
  adoption?: Adoption;
}

function getInterestStatus(status?: InterestStatus) {
  switch (status) {
    case 'PENDING':
      return {
        label: 'Aguardando resposta',
        bg: 'bg-status-available-bg',
        text: 'text-status-available-text',
        dot: 'bg-status-available',
      };
    case 'ACCEPTED':
      return {
        label: 'Interesse aceito',
        bg: 'bg-status-progress-bg',
        text: 'text-status-progress-text',
        dot: 'bg-status-progress',
      };
    case 'REJECTED':
      return {
        label: 'Interesse recusado',
        bg: 'bg-status-cancelled-bg',
        text: 'text-status-cancelled-text',
        dot: 'bg-status-cancelled',
      };
    case 'CANCELED':
      return {
        label: 'Interesse cancelado',
        bg: 'bg-status-cancelled-bg',
        text: 'text-status-cancelled-text',
        dot: 'bg-status-cancelled',
      };
    default:
      return {
        label: 'Status desconhecido',
        bg: 'bg-canvas-bg',
        text: 'text-light-on-surface-variant',
        dot: 'bg-light-outline',
      };
  }
}

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80';

function formatDate(date?: string) {
  if (!date) return '';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('pt-BR');
}

function getLocation(address?: Adoption['address']) {
  if (!address) return 'Localização não informada';
  const parts = [address.neighborhood, address.city].filter(Boolean);
  const location = parts.join(', ');
  if (!location) return address.state || 'Localização não informada';
  return address.state ? `${location} - ${address.state}` : location;
}

export default function MyAdoptionRequestsPage() {
  const [requests, setRequests] = useState<AdoptionRequest[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>('ACTIVE');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [success, setSuccess] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/users/me/adoption-requests');
      const data = response.data;
      const list: AdoptionRequest[] = Array.isArray(data)
        ? data
        : data?.content || [];
      setRequests(list);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Não foi possível carregar seus pedidos de adoção.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleCancelInterest = async (
    adoptionId: number,
    interestId: number
  ) => {
    const confirmed = window.confirm(
      'Tem certeza que deseja cancelar seu interesse nesta adoção?'
    );
    if (!confirmed) return;

    setActionLoadingId(interestId);
    setError('');
    setSuccess('');

    try {
      await api.patch(`/adoptions/${adoptionId}/interests/cancel`);
      setRequests((prev) =>
        prev.map((req) =>
          req.id === interestId ? { ...req, status: 'CANCELED' } : req
        )
      );
      setSuccess('Seu interesse foi cancelado com sucesso!');
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Não foi possível cancelar seu interesse.'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const getAdoption = (request: AdoptionRequest): Adoption => {
    return request.adoption || (request as unknown as Adoption);
  };

  const counts = useMemo(() => {
    const pending = requests.filter((r) => r.status === 'PENDING').length;
    const accepted = requests.filter((r) => r.status === 'ACCEPTED').length;
    const closed = requests.filter(
      (r) => r.status === 'CANCELED' || r.status === 'REJECTED'
    ).length;

    return {
      ACTIVE: pending + accepted,
      PENDING: pending,
      ACCEPTED: accepted,
      CLOSED: closed,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (activeTab === 'ACTIVE') {
        return req.status === 'PENDING' || req.status === 'ACCEPTED';
      }
      if (activeTab === 'PENDING') {
        return req.status === 'PENDING';
      }
      if (activeTab === 'ACCEPTED') {
        return req.status === 'ACCEPTED';
      }
      return req.status === 'CANCELED' || req.status === 'REJECTED';
    });
  }, [requests, activeTab]);

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
        {/* 1. Cabeçalho */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-3xl font-bold text-light-on-surface">
              Meus Interesses
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Acompanhe os pedidos de adoção que você enviou aos publicadores.
            </p>
          </div>

          <Link
            to="/"
            className="self-start sm:self-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              pets
            </span>
            <span>Encontrar um pet</span>
          </Link>
        </div>

        {/* Feedbacks */}
        {error && (
          <div className="p-4 rounded-xl bg-status-cancelled-bg border border-status-cancelled/30 text-status-cancelled-text text-sm font-medium">
            {error}
            <button
              type="button"
              onClick={loadRequests}
              className="ml-2 underline font-semibold cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}
        {success && (
          <div className="p-4 rounded-xl bg-status-available-bg border border-status-available/30 text-status-available-text text-sm font-medium">
            {success}
          </div>
        )}

        {/* 2. Abas de Status (mesmo padrão limpo de Meus Anúncios) */}
        <div
          role="tablist"
          aria-label="Filtrar meus interesses por status"
          className="flex items-center gap-2 overflow-x-auto border-b border-subtle-border pb-px"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'ACTIVE'}
            onClick={() => setActiveTab('ACTIVE')}
            className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'ACTIVE'
                ? 'border-terracotta-orange text-light-on-surface'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span>Ativos</span>
            <span className="px-2 py-0.5 rounded-full bg-terracotta-tint text-on-terracotta text-[11px] font-bold tabular-nums">
              {counts.ACTIVE}
            </span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'PENDING'}
            onClick={() => setActiveTab('PENDING')}
            className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'PENDING'
                ? 'border-terracotta-orange text-light-on-surface'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span>Aguardando resposta</span>
            <span className="px-2 py-0.5 rounded-full bg-status-available-bg text-status-available-text text-[11px] font-bold tabular-nums">
              {counts.PENDING}
            </span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'ACCEPTED'}
            onClick={() => setActiveTab('ACCEPTED')}
            className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'ACCEPTED'
                ? 'border-terracotta-orange text-light-on-surface'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span>Aceitos</span>
            <span className="px-2 py-0.5 rounded-full bg-status-progress-bg text-status-progress-text text-[11px] font-bold tabular-nums">
              {counts.ACCEPTED}
            </span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'CLOSED'}
            onClick={() => setActiveTab('CLOSED')}
            className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'CLOSED'
                ? 'border-terracotta-orange text-light-on-surface'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span>Encerrados</span>
            <span className="px-2 py-0.5 rounded-full bg-status-cancelled-bg text-status-cancelled-text text-[11px] font-bold tabular-nums">
              {counts.CLOSED}
            </span>
          </button>
        </div>

        {/* 3. Lista de Pedidos */}
        {loading ? (
          <div className="bg-card-surface border border-subtle-border rounded-xl p-10 text-center text-sm text-light-on-surface-variant">
            Carregando seus pedidos de adoção...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="bg-card-surface border border-subtle-border rounded-xl p-10 flex flex-col items-center text-center gap-3">
            <span className="w-12 h-12 rounded-full bg-terracotta-tint text-terracotta-orange flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">
                favorite_border
              </span>
            </span>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface">
              Nenhum pedido nesta aba
            </h2>
            <p className="text-sm text-light-on-surface-variant max-w-md">
              {requests.length === 0
                ? 'Você ainda não demonstrou interesse em nenhum pet. Explore a vitrine para encontrar seu novo companheiro!'
                : 'Não há solicitações com este status no momento.'}
            </p>
            <Link
              to="/"
              className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold"
            >
              <span className="material-symbols-outlined text-[18px]">pets</span>
              <span>Explorar vitrine</span>
            </Link>
          </div>
        ) : (
          <section role="tabpanel" className="flex flex-col gap-4">
            {filteredRequests.map((request) => {
              const adoption = getAdoption(request);
              const status = getInterestStatus(request.status);
              const image = adoption.pets?.[0]?.photoUrls?.[0] || FALLBACK_IMG;
              const publisher =
                adoption.publisher?.shelterName ||
                adoption.publisher?.name ||
                adoption.publisherName ||
                'Publicador do anúncio';
              const isClosed =
                request.status === 'CANCELED' || request.status === 'REJECTED';

              return (
                <article
                  key={request.id}
                  className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Imagem + Dados principais */}
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <Link to={`/adoptions/${adoption.id}`} className="shrink-0">
                      <img
                        src={image}
                        alt={adoption.title || 'Pet para adoção'}
                        className={`w-28 h-24 sm:w-32 sm:h-24 rounded-lg object-cover border border-subtle-border bg-light-surface-container-low ${
                          isClosed ? 'opacity-75' : ''
                        }`}
                      />
                    </Link>

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${status.bg} ${status.text} text-[11px] font-semibold`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>

                        {request.createdAt && (
                          <span className="text-xs text-light-outline tabular-nums">
                            Enviado em {formatDate(request.createdAt)}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/adoptions/${adoption.id}`}
                        className="font-title text-lg font-bold text-light-on-surface hover:text-terracotta-orange transition-colors truncate"
                      >
                        {adoption.title || 'Anúncio de adoção'}
                      </Link>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-light-on-surface-variant">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-light-outline">
                            location_on
                          </span>
                          {getLocation(adoption.address)}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-light-outline">
                            person
                          </span>
                          {publisher}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ações horizontais alinhadas */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-subtle-border">
                    <Link
                      to={`/adoptions/${adoption.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-light-on-surface text-xs font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        visibility
                      </span>
                      <span>Ver anúncio</span>
                    </Link>

                    {(request.status === 'PENDING' ||
                      request.status === 'ACCEPTED') && (
                      <button
                        type="button"
                        disabled={actionLoadingId === request.id}
                        onClick={() =>
                          handleCancelInterest(adoption.id, request.id)
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-status-cancelled-bg hover:border-status-cancelled text-status-cancelled-text text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          close
                        </span>
                        <span>
                          {actionLoadingId === request.id
                            ? 'Cancelando...'
                            : 'Cancelar interesse'}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}