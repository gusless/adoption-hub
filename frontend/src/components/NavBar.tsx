import { type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  citySearch?: string;
  onCitySearchChange?: (value: string) => void;
  onSearchSubmit?: (e: FormEvent) => void;
}

export default function Navbar({
  citySearch = '',
  onCitySearchChange,
  onSearchSubmit,
}: NavbarProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const rawName =
    user?.name ||
    (user as any)?.shelterName ||
    user?.email?.split('@')[0] ||
    'Conta';
  const firstName = rawName.trim().split(' ')[0];
  const isMyAdoptions = location.pathname === '/my-adoptions';
  const isMyRequests = location.pathname === '/my-adoption-requests';
  const isAdminVaccines = location.pathname === '/admin/vaccines';
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isShelter = Boolean(user?.role?.toUpperCase().includes('SHELTER'));

  return (
    <header className="sticky top-0 z-40 bg-card-surface border-b border-subtle-border shadow-sm">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6 h-[72px] flex items-center justify-between gap-4">
        {/* Logo Adoption Hub */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-orange rounded"
        >
          <span className="w-9 h-9 rounded-lg bg-terracotta-orange text-on-terracotta flex items-center justify-center shadow-sm">
            <span
              className="material-symbols-outlined text-[22px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              pets
            </span>
          </span>
          <span className="font-headline text-xl font-semibold text-light-on-surface tracking-tight">
            Adoption Hub
          </span>
        </Link>

        {/* Barra de busca por cidade (Desktop) */}
        {onCitySearchChange && (
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit?.(e);
            }}
            className="hidden md:flex flex-1 max-w-md mx-4"
          >
            <label htmlFor="header-city-search" className="sr-only">
              Buscar por cidade
            </label>
            <div className="relative w-full flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 pointer-events-none"
              >
                location_on
              </span>
              <input
                id="header-city-search"
                type="search"
                value={citySearch}
                onChange={(e) => onCitySearchChange(e.target.value)}
                placeholder="Buscar por cidade (ex: Natal, São Paulo)..."
                className="w-full rounded-full border border-subtle-border bg-canvas-bg pl-10 pr-4 py-2 text-sm text-light-on-surface placeholder:text-light-outline focus:bg-card-surface focus:border-terracotta-orange focus:ring-2 focus:ring-terracotta-orange/20 focus:outline-none transition-colors"
              />
            </div>
          </form>
        )}

        {/* Ações do usuário e CTA Publicar Anúncio */}
        <nav aria-label="Menu do usuário" className="flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin/vaccines"
                  aria-current={isAdminVaccines ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isAdminVaccines
                      ? 'bg-shelter-indigo-tint text-shelter-indigo'
                      : 'text-shelter-indigo hover:bg-shelter-indigo-tint/60'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    vaccines
                  </span>
                  <span className="hidden sm:inline">Vacinas</span>
                </Link>
              )}

              {!isShelter && (
                  <Link
                      to="/my-adoption-requests"
                      aria-current={isMyRequests ? 'page' : undefined}
                      className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                          isMyRequests
                              ? 'bg-shelter-indigo-tint text-shelter-indigo'
                              : 'text-light-on-surface-variant hover:text-shelter-indigo hover:bg-canvas-bg'
                      }`}
                  >
                    Meus Interesses
                  </Link>
              )}

              <Link
                to="/my-adoptions"
                aria-current={isMyAdoptions ? 'page' : undefined}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isMyAdoptions
                    ? 'bg-shelter-indigo-tint text-shelter-indigo'
                    : 'text-light-on-surface-variant hover:text-shelter-indigo hover:bg-canvas-bg'
                }`}
              >
                Meus Anúncios
              </Link>

              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-canvas-bg border border-subtle-border text-xs font-medium text-light-on-surface">
                <span className="material-symbols-outlined text-[16px] text-shelter-indigo">
                  {user?.role === 'ROLE_SHELTER'
                    ? 'verified'
                    : isAdmin
                    ? 'admin_panel_settings'
                    : 'person'}
                </span>
                <span className="max-w-[120px] truncate">{firstName}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center px-3 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-status-cancelled-bg hover:text-status-cancelled-text text-sm font-semibold text-light-on-surface-variant transition-colors cursor-pointer"
              >
                Sair
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-subtle-border bg-card-surface hover:bg-canvas-bg text-sm font-semibold text-light-on-surface transition-colors"
            >
              Entrar
            </Link>
          )}

          <Link
            to="/adoptions/new"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover text-on-terracotta text-sm font-semibold shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add
            </span>
            <span>Publicar Anúncio</span>
          </Link>
        </nav>
      </div>

      {/* Atalhos rápidos no mobile quando autenticado */}
      {isAuthenticated && (
        <div className="sm:hidden px-4 py-2 border-t border-subtle-border bg-canvas-bg flex items-center gap-2 overflow-x-auto">
          {!isShelter && (
              <Link
                  to="/my-adoption-requests"
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      isMyRequests
                          ? 'bg-shelter-indigo-tint text-shelter-indigo'
                          : 'bg-card-surface border border-subtle-border text-light-on-surface-variant'
                  }`}
              >
                Meus Interesses
              </Link>
          )}
          <Link
            to="/my-adoptions"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              isMyAdoptions
                ? 'bg-shelter-indigo-tint text-shelter-indigo'
                : 'bg-card-surface border border-subtle-border text-light-on-surface-variant'
            }`}
          >
            Meus Anúncios
          </Link>
        </div>
      )}

      {/* Busca rápida no mobile */}
      {onCitySearchChange && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit?.(e);
          }}
          className="md:hidden px-4 pb-2 border-t border-subtle-border pt-2 bg-card-surface"
        >
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none"
            >
              location_on
            </span>
            <input
              type="search"
              aria-label="Buscar por cidade"
              value={citySearch}
              onChange={(e) => onCitySearchChange(e.target.value)}
              placeholder="Buscar por cidade..."
              className="w-full rounded-full border border-subtle-border bg-canvas-bg pl-9 pr-4 py-1.5 text-xs text-light-on-surface placeholder:text-light-outline focus:bg-card-surface focus:border-terracotta-orange focus:outline-none"
            />
          </div>
        </form>
      )}
    </header>
  );
}