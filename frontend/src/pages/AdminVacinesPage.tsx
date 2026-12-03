import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, vaccineService } from '../services/api';
import type { VaccineResponse } from '../types/api';

type SpeciesFilter = 'ALL' | 'DOG' | 'CAT' | 'BOTH';
type TargetSpecie = 'DOG' | 'CAT' | 'BOTH';

function formatId(id: number): string {
  return `#${String(id).padStart(3, '0')}`;
}

export default function AdminVaccinesPage() {
  const [vaccines, setVaccines] = useState<VaccineResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<SpeciesFilter>('ALL');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Estado do Modal Cadastrar / Editar Vacina
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVaccine, setEditingVaccine] = useState<VaccineResponse | null>(null);
  const [vaccineName, setVaccineName] = useState('');
  const [targetSpecie, setTargetSpecie] = useState<TargetSpecie>('DOG');
  const [saving, setSaving] = useState(false);

  const loadVaccines = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await vaccineService.list();
      const raw = res.data as any;
      const list: VaccineResponse[] = Array.isArray(raw) ? raw : raw?.content || [];
      setVaccines(list);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || 'Não foi possível carregar o catálogo de vacinas.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVaccines();
  }, [loadVaccines]);

  const filteredVaccines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vaccines.filter((v) => {
      const matchesName = !q || v.name.toLowerCase().includes(q);
      const spec = (v.targetSpecie || 'BOTH') as TargetSpecie;
      const matchesSpecies = speciesFilter === 'ALL' || spec === speciesFilter;
      return matchesName && matchesSpecies;
    });
  }, [vaccines, searchQuery, speciesFilter]);

  const openCreateModal = () => {
    setEditingVaccine(null);
    setVaccineName('');
    setTargetSpecie('DOG');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (vaccine: VaccineResponse) => {
    setEditingVaccine(vaccine);
    setVaccineName(vaccine.name);
    setTargetSpecie((vaccine.targetSpecie as TargetSpecie) || 'DOG');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingVaccine(null);
  };

  const handleSaveVaccine = async (e: FormEvent) => {
    e.preventDefault();
    if (!vaccineName.trim()) return;

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      name: vaccineName.trim(),
      targetSpecie,
    };

    try {
      if (editingVaccine) {
        await api.put(`/vaccines/${editingVaccine.id}`, payload);
        setSuccessMsg(`Vacina "${payload.name}" atualizada com sucesso!`);
      } else {
        await api.post('/vaccines', payload);
        setSuccessMsg(`Vacina "${payload.name}" cadastrada no catálogo!`);
      }
      closeModal();
      await loadVaccines();
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 403) {
        setErrorMsg('Acesso negado: apenas administradores podem cadastrar ou editar vacinas.');
      } else {
        setErrorMsg(
          err?.response?.data?.message || 'Não foi possível salvar a vacina.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg text-light-on-surface font-body antialiased">
      {/* Header Administrativo */}
      <header className="sticky top-0 z-40 bg-card-surface border-b border-subtle-border shadow-sm">
        <div className="max-w-[1024px] mx-auto px-4 lg:px-6 h-[72px] flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-orange"
          >
            <span className="w-9 h-9 rounded bg-terracotta-orange text-on-terracotta flex items-center justify-center shadow-sm">
              <span
                className="material-symbols-outlined text-[22px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                pets
              </span>
            </span>
            <span className="font-headline text-xl font-bold text-light-on-surface tracking-tight">
              Adoption Hub
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface"
            >
              Voltar à vitrine
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-shelter-indigo-tint text-shelter-indigo text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                admin_panel_settings
              </span>
              Administrador
            </span>
          </div>
        </div>
      </header>

      {/* Conteúdo Centralizado (max-width 1024px) */}
      <main className="flex-1 max-w-[1024px] w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
        {/* 1. Cabeçalho da página */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-3xl font-bold text-light-on-surface">
              Catálogo Oficial de Vacinas
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Gerencie as vacinas disponíveis para seleção nos cadastros de cães e gatos
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="self-start sm:self-auto shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add
            </span>
            <span>Nova Vacina</span>
          </button>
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

        {/* 2. Barra de Filtros rápida */}
        <section
          aria-label="Filtros do catálogo de vacinas"
          className="bg-card-surface border border-subtle-border rounded-xl shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="relative flex-1 max-w-sm flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 pointer-events-none"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar por nome da vacina"
              placeholder="Buscar por nome da vacina..."
              className="w-full rounded-lg border border-subtle-border bg-canvas-bg pl-10 pr-4 py-2 text-sm text-light-on-surface placeholder:text-light-outline focus:bg-card-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Filtrar por Espécie Alvo"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { value: 'ALL', label: 'Todas' },
                { value: 'DOG', label: 'Cachorro (DOG)' },
                { value: 'CAT', label: 'Gato (CAT)' },
                { value: 'BOTH', label: 'Ambos (BOTH)' },
              ] as const
            ).map((opt) => {
              const active = speciesFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSpeciesFilter(opt.value)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-terracotta-orange text-on-terracotta'
                      : 'bg-canvas-bg border border-subtle-border text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Tabela de Vacinas */}
        <section
          aria-label="Lista de vacinas cadastradas"
          className="bg-card-surface border border-subtle-border rounded-xl shadow-sm overflow-hidden"
        >
          {loading ? (
            <div className="p-10 text-center text-sm text-light-on-surface-variant">
              Carregando catálogo oficial de vacinas...
            </div>
          ) : filteredVaccines.length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[32px] text-light-outline">
                vaccines
              </span>
              <p className="text-sm font-semibold text-light-on-surface">
                Nenhuma vacina encontrada
              </p>
              <p className="text-xs text-light-on-surface-variant">
                Ajuste a busca ou cadastre uma nova vacina no botão acima.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-canvas-bg border-b border-subtle-border">
                  <tr>
                    <th className="px-6 py-3 text-xs font-semibold text-light-on-surface-variant w-24">
                      ID
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-light-on-surface-variant">
                      Nome da Vacina
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-light-on-surface-variant">
                      Espécie Alvo
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-light-on-surface-variant text-right">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle-border">
                  {filteredVaccines.map((vaccine) => {
                    const spec = (vaccine.targetSpecie || 'BOTH') as TargetSpecie;
                    return (
                      <tr
                        key={vaccine.id}
                        className="hover:bg-canvas-bg/60 transition-colors"
                      >
                        <td className="px-6 py-3.5 font-mono text-xs text-light-outline tabular-nums">
                          {formatId(vaccine.id)}
                        </td>
                        <td className="px-6 py-3.5 text-sm font-bold text-light-on-surface">
                          {vaccine.name}
                        </td>
                        <td className="px-6 py-3.5">
                          {spec === 'DOG' && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-status-adopted-bg text-status-adopted-text text-[11px] font-semibold">
                              Cachorro (DOG)
                            </span>
                          )}
                          {spec === 'CAT' && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-shelter-indigo-tint text-shelter-indigo text-[11px] font-semibold">
                              Gato (CAT)
                            </span>
                          )}
                          {spec === 'BOTH' && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-status-available-bg text-status-available-text text-[11px] font-semibold">
                              Ambos (BOTH)
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => openEditModal(vaccine)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-shelter-indigo text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              edit
                            </span>
                            Editar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* 4. Modal Cadastrar / Editar Vacina */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vaccine-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="w-full max-w-lg bg-card-surface border border-subtle-border rounded-xl shadow-xl overflow-hidden">
            <header className="px-6 py-4 border-b border-subtle-border flex items-center justify-between">
              <h2
                id="vaccine-modal-title"
                className="font-headline text-xl font-bold text-light-on-surface"
              >
                {editingVaccine ? 'Editar Vacina' : 'Cadastrar Vacina'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fechar modal"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-outline hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form className="p-6 flex flex-col gap-6" onSubmit={handleSaveVaccine}>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">
                  Nome da Vacina
                </span>
                <input
                  type="text"
                  required
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                  placeholder="Ex: V10, Antirrábica, V4 Felina"
                  className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                />
              </label>

              <fieldset className="flex flex-col gap-2">
                <legend className="text-xs font-semibold text-light-on-surface mb-1">
                  Espécie Alvo
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="modal_species"
                      value="DOG"
                      checked={targetSpecie === 'DOG'}
                      onChange={() => setTargetSpecie('DOG')}
                      className="peer sr-only"
                    />
                    <span className="block text-center py-2.5 px-3 rounded-lg border border-subtle-border bg-card-surface text-xs font-semibold text-light-on-surface-variant peer-checked:border-status-adopted peer-checked:bg-status-adopted-bg peer-checked:text-status-adopted-text transition-colors">
                      Cachorro
                    </span>
                  </label>
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="modal_species"
                      value="CAT"
                      checked={targetSpecie === 'CAT'}
                      onChange={() => setTargetSpecie('CAT')}
                      className="peer sr-only"
                    />
                    <span className="block text-center py-2.5 px-3 rounded-lg border border-subtle-border bg-card-surface text-xs font-semibold text-light-on-surface-variant peer-checked:border-shelter-indigo peer-checked:bg-shelter-indigo-tint peer-checked:text-shelter-indigo transition-colors">
                      Gato
                    </span>
                  </label>
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="modal_species"
                      value="BOTH"
                      checked={targetSpecie === 'BOTH'}
                      onChange={() => setTargetSpecie('BOTH')}
                      className="peer sr-only"
                    />
                    <span className="block text-center py-2.5 px-3 rounded-lg border border-subtle-border bg-card-surface text-xs font-semibold text-light-on-surface-variant peer-checked:border-status-available peer-checked:bg-status-available-bg peer-checked:text-status-available-text transition-colors">
                      Ambos
                    </span>
                  </label>
                </div>
              </fieldset>

              <footer className="pt-4 border-t border-subtle-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-light-surface-container-low text-light-on-surface text-sm font-semibold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta shadow-sm text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Salvando...' : 'Salvar Vacina'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}