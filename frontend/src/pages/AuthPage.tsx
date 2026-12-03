import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Gender } from '../types/api';

const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [profileType, setProfileType] = useState<'individual' | 'shelter'>('individual');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estados de Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Estados Comuns de Cadastro
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Estados Pessoa Física (User)
  const [cpf, setCpf] = useState('');
  const [birth, setBirth] = useState('');
  const [genre, setGenre] = useState<Gender | ''>('');
  const [photoUrl, setPhotoUrl] = useState('');

  // Estados Abrigo / ONG (Shelter)
  const [cnpj, setCnpj] = useState('');
  const [shelterPhotos, setShelterPhotos] = useState<string[]>(['']);

  // Estados de Endereço
  const [cep, setCep] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');

  // Busca automática de CEP via ViaCEP
  const handleCepLookup = async () => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setState(data.uf || '');
        setCity(data.localidade || '');
        setNeighborhood(data.bairro || '');
        setStreet(data.logradouro || '');
      }
    } catch {
      // Silencia erro de rede externa; usuário pode preencher manualmente
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const response = await authService.login({
        email: loginEmail,
        password: loginPassword,
      });
      login(response.data);
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || 'E-mail ou senha inválidos. Verifique seus dados.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const addressPayload = {
      cep: cep.replace(/\D/g, ''),
      state,
      city,
      neighborhood,
      street,
      number,
      complement: complement || undefined,
    };

    try {
      if (profileType === 'individual') {
        const response = await authService.registerUser({
          name,
          email,
          password,
          cpf: cpf.replace(/\D/g, ''),
          birth,
          phone: phone.replace(/\D/g, ''),
          genre: genre as Gender,
          photoUrl: photoUrl.trim() || undefined,
          address: addressPayload,
        } as any);
        login(response.data);
      } else {
        const validPhotos = shelterPhotos.map((u) => u.trim()).filter(Boolean);
        if (validPhotos.length === 0) {
          setErrorMsg('Adicione pelo menos 1 URL de foto do abrigo.');
          setLoading(false);
          return;
        }
        const response = await authService.registerShelter({
          shelterName: name,
          email,
          password,
          cnpj: cnpj.replace(/\D/g, ''),
          phone: phone.replace(/\D/g, ''),
          photoUrls: validPhotos,
          address: addressPayload,
        } as any);
        login(response.data);
      }
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      const backendErrors = err.response?.data?.errors;
      if (Array.isArray(backendErrors) && backendErrors.length > 0) {
        setErrorMsg(backendErrors.map((e: any) => `${e.field}: ${e.message}`).join(' | '));
      } else {
        setErrorMsg(
          err.response?.data?.message || 'Erro ao concluir cadastro. Verifique os campos.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const updateShelterPhoto = (index: number, value: string) => {
    const updated = [...shelterPhotos];
    updated[index] = value;
    setShelterPhotos(updated);
  };

  return (
    <div className="min-h-screen bg-canvas-bg text-light-on-surface font-body antialiased flex flex-col items-center justify-center px-4 py-8">
      {/* Marca centralizada no topo */}
      <div className="w-full max-w-2xl flex flex-col items-center gap-2 mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-orange rounded"
        >
          <span className="w-10 h-10 rounded-lg bg-terracotta-orange text-on-terracotta flex items-center justify-center shadow-sm">
            <span
              className="material-symbols-outlined text-[24px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              pets
            </span>
          </span>
          <span className="font-headline text-2xl font-bold text-light-on-surface tracking-tight">
            Adoption Hub
          </span>
        </Link>
        <p className="text-sm text-light-on-surface-variant text-center">
          Conectando adotantes responsáveis, protetores e abrigos verificados.
        </p>
      </div>

      {/* Card Centralizado de Autenticação */}
      <main className="w-full max-w-2xl bg-card-surface border border-subtle-border rounded-xl shadow-sm overflow-hidden">
        {/* Abas no topo: Entrar | Criar Conta */}
        <div role="tablist" aria-label="Modo de acesso" className="grid grid-cols-2 border-b border-subtle-border bg-canvas-bg">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-4 px-6 text-sm font-semibold border-b-2 transition-colors ${
              mode === 'login'
                ? 'text-light-on-surface bg-card-surface border-terracotta-orange'
                : 'text-light-on-surface-variant hover:text-light-on-surface border-transparent'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`py-4 px-6 text-sm font-semibold border-b-2 transition-colors ${
              mode === 'register'
                ? 'text-light-on-surface bg-card-surface border-terracotta-orange'
                : 'text-light-on-surface-variant hover:text-light-on-surface border-transparent'
            }`}
          >
            Criar Conta
          </button>
        </div>

        {/* Banner de Erro da API */}
        {errorMsg && (
          <div className="mx-6 mt-6 p-3.5 rounded-lg bg-status-cancelled-bg border border-status-cancelled/30 text-status-cancelled-text text-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* 1. Painel Aba "Entrar" */}
        {mode === 'login' ? (
          <section className="p-6 sm:p-8 flex flex-col gap-6">
            <header className="flex flex-col gap-1">
              <h1 className="font-headline text-xl font-semibold text-light-on-surface">
                Bem-vindo de volta
              </h1>
              <p className="text-sm text-light-on-surface-variant">
                Acesse sua conta para acompanhar seus anúncios e pedidos de adoção.
              </p>
            </header>

            <form className="flex flex-col gap-4" onSubmit={handleLoginSubmit}>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">E-mail</span>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 pointer-events-none">
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    autoComplete="email"
                    className="w-full rounded-lg border border-subtle-border bg-card-surface pl-10 pr-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Senha</span>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-[20px] text-light-outline absolute left-3.5 pointer-events-none">
                    lock
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-subtle-border bg-card-surface pl-10 pr-11 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Mostrar ou ocultar senha"
                    className="absolute right-2.5 p-1 rounded text-light-outline hover:text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full inline-flex items-center justify-center px-5 py-3 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover disabled:opacity-60 text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>

            <footer className="pt-4 border-t border-subtle-border text-center">
              <p className="text-sm text-light-on-surface-variant">
                Ainda não tem uma conta?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-shelter-indigo font-semibold hover:underline px-1 cursor-pointer"
                >
                  Criar Conta
                </button>
              </p>
            </footer>
          </section>
        ) : (
          /* 2. Painel Aba "Criar Conta" */
          <section className="p-6 sm:p-8 flex flex-col gap-6">
            <header className="flex flex-col gap-1">
              <h1 className="font-headline text-xl font-semibold text-light-on-surface">
                Criar sua conta
              </h1>
              <p className="text-sm text-light-on-surface-variant">
                Escolha seu perfil e preencha seus dados para começar.
              </p>
            </header>

            {/* Seletor em cards no topo: Pessoa Física vs Abrigo/ONG */}
            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-semibold text-light-on-surface mb-1">
                Tipo de perfil
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="cursor-pointer">
                  <input
                    type="radio"
                    name="profile_type"
                    checked={profileType === 'individual'}
                    onChange={() => setProfileType('individual')}
                    className="sr-only"
                  />
                  <span
                    className={`flex items-start gap-2.5 p-4 rounded-lg border transition-colors ${
                      profileType === 'individual'
                        ? 'border-terracotta-orange bg-terracotta-tint/50'
                        : 'border-subtle-border bg-card-surface'
                    }`}
                  >
                    <span className="w-9 h-9 rounded-lg bg-terracotta-tint text-light-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">person</span>
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-semibold text-light-on-surface">
                        Sou Pessoa Física / Adotante
                      </span>
                      <span className="text-xs text-light-on-surface-variant">
                        Para adotar ou divulgar como protetor
                      </span>
                    </span>
                  </span>
                </label>

                <label className="cursor-pointer">
                  <input
                    type="radio"
                    name="profile_type"
                    checked={profileType === 'shelter'}
                    onChange={() => setProfileType('shelter')}
                    className="sr-only"
                  />
                  <span
                    className={`flex items-start gap-2.5 p-4 rounded-lg border transition-colors ${
                      profileType === 'shelter'
                        ? 'border-shelter-indigo bg-shelter-indigo-tint/60'
                        : 'border-subtle-border bg-card-surface'
                    }`}
                  >
                    <span className="w-9 h-9 rounded-lg bg-shelter-indigo-tint text-shelter-indigo flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">verified</span>
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-semibold text-light-on-surface">
                        Sou Abrigo / ONG
                      </span>
                      <span className="text-xs text-light-on-surface-variant">
                        Instituição com CNPJ e selo verificado
                      </span>
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>

            <form className="flex flex-col gap-6" onSubmit={handleRegisterSubmit}>
              {/* Campos Comuns + Específicos do Perfil */}
              <div className="flex flex-col gap-4">
                <h2 className="font-title text-base font-semibold text-light-on-surface border-b border-subtle-border pb-1">
                  {profileType === 'individual' ? 'Dados Pessoais' : 'Dados do Abrigo / ONG'}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">
                      {profileType === 'individual' ? 'Nome completo' : 'Nome do Abrigo'}
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={
                        profileType === 'individual'
                          ? 'Ex: Maria Clara Oliveira'
                          : 'Ex: Abrigo Patinhas do Sol'
                      }
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">
                      {profileType === 'individual' ? 'E-mail' : 'E-mail institucional'}
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contato@exemplo.com"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Senha</span>
                    <div className="relative flex items-center">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Ex: Senha@123"
                        className="w-full rounded-lg border border-subtle-border bg-card-surface pl-3.5 pr-11 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 p-1 rounded text-light-outline hover:text-light-on-surface"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                    <span className="text-xs text-light-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px] text-shelter-indigo">
                        info
                      </span>
                      Mín. 8 caracteres, letra maiúscula, minúscula, número e símbolo (@$!%*?&#._-)
                    </span>
                  </label>

                  {profileType === 'individual' ? (
                    <>
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">CPF</span>
                        <input
                          type="text"
                          required
                          value={cpf}
                          onChange={(e) => setCpf(e.target.value)}
                          placeholder="000.000.000-00"
                          className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">
                          Data de nascimento
                        </span>
                        <input
                          type="date"
                          required
                          value={birth}
                          onChange={(e) => setBirth(e.target.value)}
                          className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">
                          Telefone com DDD
                        </span>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="(84) 99999-0000"
                          className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">Gênero</span>
                        <select
                          required
                          value={genre}
                          onChange={(e) => setGenre(e.target.value as Gender)}
                          className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                        >
                          <option value="">Selecione</option>
                          <option value="MALE">Masculino</option>
                          <option value="FEMALE">Feminino</option>
                          <option value="OTHER">Outro</option>
                        </select>
                      </label>

                      <label className="sm:col-span-2 flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">
                          URL da foto de perfil (opcional)
                        </span>
                        <input
                          type="url"
                          value={photoUrl}
                          onChange={(e) => setPhotoUrl(e.target.value)}
                          placeholder="https://exemplo.com/minha-foto.jpg"
                          className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">CNPJ</span>
                        <input
                          type="text"
                          required
                          value={cnpj}
                          onChange={(e) => setCnpj(e.target.value)}
                          placeholder="00.000.000/0001-00"
                          className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-semibold text-light-on-surface">
                          Telefone com DDD
                        </span>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="(84) 3200-0000"
                          className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                        />
                      </label>

                      <div className="sm:col-span-2 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-light-on-surface">
                            Fotos do abrigo (mínimo 1 URL)
                          </span>
                          <button
                            type="button"
                            onClick={() => setShelterPhotos([...shelterPhotos, ''])}
                            className="inline-flex items-center gap-1 text-xs text-shelter-indigo hover:underline font-semibold"
                          >
                            <span className="material-symbols-outlined text-[16px]">add</span>
                            Adicionar URL de foto
                          </button>
                        </div>
                        <div className="flex flex-col gap-2">
                          {shelterPhotos.map((url, idx) => (
                            <div key={idx} className="flex gap-2">
                              <input
                                type="url"
                                required={idx === 0}
                                value={url}
                                onChange={(e) => updateShelterPhoto(idx, e.target.value)}
                                placeholder={`https://exemplo.com/foto-abrigo-${idx + 1}.jpg`}
                                className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                              />
                              {shelterPhotos.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShelterPhotos(shelterPhotos.filter((_, i) => i !== idx))
                                  }
                                  className="px-2.5 text-status-cancelled hover:bg-status-cancelled-bg rounded-lg"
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
                    </>
                  )}
                </div>
              </div>

              {/* Seção Endereço */}
              <div className="flex flex-col gap-4">
                <h2 className="font-title text-base font-semibold text-light-on-surface border-b border-subtle-border pb-1">
                  Endereço
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">CEP</span>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        required
                        value={cep}
                        onChange={(e) => setCep(e.target.value)}
                        onBlur={handleCepLookup}
                        placeholder="59000000"
                        className="w-full rounded-lg border border-subtle-border bg-card-surface pl-3.5 pr-10 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleCepLookup}
                        aria-label="Buscar CEP"
                        className="absolute right-2 p-1 rounded text-shelter-indigo hover:bg-shelter-indigo-tint"
                      >
                        <span className="material-symbols-outlined text-[20px]">search</span>
                      </button>
                    </div>
                  </label>

                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Estado (UF)</span>
                    <select
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    >
                      <option value="">UF</option>
                      {UFS.map((uf) => (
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
                      placeholder="Natal"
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
                      placeholder="Capim Macio"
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
                      placeholder="Av. Eng. Roberto Freire"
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
                      placeholder="1420"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-4 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Complemento</span>
                    <input
                      type="text"
                      value={complement}
                      onChange={(e) => setComplement(e.target.value)}
                      placeholder="Apto 302, Bloco B (opcional)"
                      className="w-full rounded-lg border border-subtle-border bg-card-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-shelter-indigo focus:ring-2 focus:ring-shelter-indigo/20 focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center px-5 py-3 rounded-lg bg-terracotta-orange hover:bg-terracotta-hover disabled:opacity-60 text-on-terracotta text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {loading ? 'Cadastrando...' : 'Finalizar Cadastro'}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}