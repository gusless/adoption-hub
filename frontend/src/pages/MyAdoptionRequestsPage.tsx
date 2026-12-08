import {useCallback, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import Navbar from '../components/NavBar';
import {api} from '../services/api';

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
                style: 'bg-status-available-bg text-status-available-text',
            };

        case 'ACCEPTED':
            return {
                label: 'Interesse aceito',
                style: 'bg-status-progress-bg text-status-progress-text',
            };

        case 'REJECTED':
            return {
                label: 'Interesse recusado',
                style: 'bg-status-cancelled-bg text-status-cancelled-text',
            };

        case 'CANCELED':
            return {
                label: 'Interesse cancelado',
                style: 'bg-status-cancelled-bg text-status-cancelled-text',
            };

        default:
            return {
                label: 'Status desconhecido',
                style: 'bg-gray-100 text-gray-600',
            };
    }
}

const FALLBACK_IMG =
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80';

function formatDate(date?: string) {
    if (!date) return 'Data não informada';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString('pt-BR');
}

function getLocation(address?: Adoption['address']) {
    if (!address) return 'Localização não informada';

    const parts = [
        address.neighborhood,
        address.city,
    ].filter(Boolean);

    const location = parts.join(', ');

    if (!location) return address.state || 'Localização não informada';

    return address.state
        ? `${location} - ${address.state}`
        : location;
}

export default function MyAdoptionRequestsPage() {
    const [requests, setRequests] = useState<AdoptionRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
    const [success, setSuccess] = useState('');

    const loadRequests = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            // Endpoint esperado: interesses enviados pelo usuário autenticado
            const response = await api.get('users/me/adoption-requests');

            const data = response.data;

            const list = Array.isArray(data)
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

            setRequests((previousRequests) =>
                previousRequests.filter(
                    (request) => request.id !== interestId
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

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const getAdoption = (request: AdoptionRequest): Adoption => {
        return request.adoption || (request as unknown as Adoption);
    };

    const pendingCount = requests.filter(
        (request) => request.status === 'PENDING'
    ).length;

    return (
        <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
            <Navbar/>

            <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">

                {/* Cabeçalho */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="font-headline text-3xl font-bold">
                            Meus Pedidos de Adoção
                        </h1>

                        <p className="text-sm text-light-on-surface-variant mt-1">
                            Acompanhe os pets pelos quais você demonstrou interesse.
                        </p>
                    </div>

                    <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold transition-colors"
                    >
            <span className="material-symbols-outlined">
              pets
            </span>
                        Encontrar um pet
                    </Link>
                </div>
                {success && (
                    <div
                        className="p-4 rounded-xl bg-status-available-bg border border-status-available/30 text-status-available-text text-sm font-medium">
                        {success}
                    </div>
                )}
                {/* Resumo */}
                {!loading && !error && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-card-surface border border-subtle-border rounded-xl p-5">
                            <p className="text-sm text-light-on-surface-variant">
                                Total de interesses
                            </p>
                            <p className="text-3xl font-bold mt-2">
                                {requests.length}
                            </p>
                        </div>

                        <div className="bg-card-surface border border-subtle-border rounded-xl p-5">
                            <p className="text-sm text-light-on-surface-variant">
                                Aguardando resposta
                            </p>
                            <p className="text-3xl font-bold text-status-available-text mt-2">
                                {pendingCount}
                            </p>
                        </div>

                        <div className="bg-card-surface border border-subtle-border rounded-xl p-5">
                            <p className="text-sm text-light-on-surface-variant">
                                Outros status
                            </p>
                            <p className="text-3xl font-bold mt-2">
                                {requests.length - pendingCount}
                            </p>
                        </div>
                    </div>
                )}

                {/* Erro */}
                {error && (
                    <div
                        className="p-4 rounded-xl bg-status-cancelled-bg border border-status-cancelled/30 text-status-cancelled-text text-sm">
                        {error}
                        <button
                            onClick={loadRequests}
                            className="ml-2 underline font-semibold"
                        >
                            Tentar novamente
                        </button>
                    </div>
                )}

                {/* Carregamento */}
                {loading && (
                    <div
                        className="bg-card-surface border border-subtle-border rounded-xl p-10 text-center text-sm text-light-on-surface-variant">
                        Carregando seus pedidos de adoção...
                    </div>
                )}

                {/* Lista vazia */}
                {!loading && !error && requests.length === 0 && (
                    <div
                        className="bg-card-surface border border-subtle-border rounded-xl p-10 flex flex-col items-center text-center gap-3">
            <span
                className="w-14 h-14 rounded-full bg-terracotta-tint text-terracotta-orange flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">
                favorite_border
              </span>
            </span>

                        <h2 className="font-headline text-xl font-semibold">
                            Você ainda não demonstrou interesse em nenhum pet
                        </h2>

                        <p className="text-sm text-light-on-surface-variant max-w-md">
                            Quando você demonstrar interesse em um anúncio, ele aparecerá
                            nesta página para que possa acompanhar sua solicitação.
                        </p>

                        <Link
                            to="/"
                            className="mt-2 px-5 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold"
                        >
                            Encontrar pets para adoção
                        </Link>
                    </div>
                )}

                {/* Lista de pedidos */}
                {!loading && !error && requests.length > 0 && (
                    <section className="flex flex-col gap-4">
                        {requests.map((request) => {
                            const adoption = getAdoption(request);

                            const status = getInterestStatus(request.status as InterestStatus);
                            const image =
                                adoption.pets?.[0]?.photoUrls?.[0] || FALLBACK_IMG;

                            const publisher =
                                adoption.publisher?.shelterName ||
                                adoption.publisher?.name ||
                                'Publicador do anúncio';

                            return (
                                <article
                                    key={request.id}
                                    className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-4 sm:p-6 flex flex-col sm:flex-row gap-5"
                                >
                                    {/* Imagem */}
                                    <Link
                                        to={`/adoptions/${adoption.id}`}
                                        className="shrink-0"
                                    >
                                        <img
                                            src={image}
                                            alt={adoption.title || 'Pet para adoção'}
                                            className="w-full sm:w-36 h-44 sm:h-32 rounded-lg object-cover border border-subtle-border"
                                        />
                                    </Link>

                                    {/* Informações */}
                                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                      <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${status.style}`}
                      >
                        {status.label}
                      </span>
                                        </div>

                                        <Link
                                            to={`/adoptions/${adoption.id}`}
                                            className="font-headline text-lg font-bold hover:text-terracotta-orange transition-colors"
                                        >
                                            {adoption.title || 'Anúncio de adoção'}
                                        </Link>

                                        <p className="text-xs text-light-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">
                        location_on
                      </span>
                                            {getLocation(adoption.address)}
                                        </p>

                                        <p className="text-xs text-light-on-surface-variant">
                                            Publicado por: {publisher}
                                        </p>

                                    </div>

                                    {/* Ações */}
                                    <div
                                        className="flex flex-col gap-2 border-t sm:border-t-0 sm:border-l border-subtle-border pt-3 sm:pt-0 sm:pl-5 sm:min-w-[190px]">

                                        <Link
                                            to={`/adoptions/${adoption.id}`}
                                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-sm font-semibold transition-colors"
                                        >
        <span className="material-symbols-outlined text-lg">
            visibility
        </span>
                                            Ver anúncio
                                        </Link>

                                        {(request.status === 'PENDING' ||
                                            request.status === 'ACCEPTED') && (
                                            <button
                                                type="button"
                                                disabled={actionLoadingId === request.id}
                                                onClick={() => handleCancelInterest(adoption.id, request.id)}
                                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-status-cancelled/30 bg-status-cancelled-bg hover:bg-status-cancelled/10 text-status-cancelled-text text-sm font-semibold transition-colors disabled:opacity-50"
                                            >
            <span className="material-symbols-outlined text-lg">
                close
            </span>

                                                {actionLoadingId === adoption.id
                                                    ? 'Cancelando...'
                                                    : 'Cancelar interesse'}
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
