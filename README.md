# Pet Adoption API

API RESTful desenvolvida em Java e Spring Boot 4 para gerenciamento de adoção responsável de animais, conectando tutores individuais e abrigos a potenciais adotantes. 

[Link para o repositório do GitHub deste projeto](https://github.com/gusless/adoption-hub)

---

## Colaboradores

* Augusto César da Silva Carvalho | 20250058768
* Marcos Paulo Santos Bento da Silva | 20250060659
* Maria Eduarda dos Santos Carvalhos | 20250033141

---

## Tecnologias Utilizadas

* **Java 21+** & **Spring Boot 4**
* **Spring Data JPA** & **Hibernate**
* **Spring Security** com autenticação stateless via **JWT**
* **PostgreSQL** (ambiente padrão / produção)
* **H2 Database** (banco em memória para desenvolvimento rápido e integração com frontend)
* **Flyway** para versionamento e migração de schema (`db/migration/postgresql` e `db/migration/h2`)
* **Jakarta Bean Validation** & **Hibernate Validator**

---

## Pré-requisitos

* **JDK 21** ou superior instalado
* **Maven** (ou utilizar o wrapper `./mvnw` incluso no projeto)
* **PostgreSQL** *(opcional — necessário apenas se for rodar fora do modo Demo)*

---

## Como Rodar o Backend

### Opção 1: Modo Demo (Recomendado para desenvolvimento e integração com Frontend)

Este modo sobe a aplicação utilizando um **banco de dados H2 em memória**, aplicando automaticamente todas as migrations e populando dados iniciais (usuários, abrigo, vacinas e adoções) sem precisar instalar ou configurar o PostgreSQL.

**No Linux / macOS / Git Bash:**
```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=demo
```

**No Windows (PowerShell):**
```powershell
./mvnw spring-boot:run "-Dspring-boot.run.profiles=demo"
```

* **URL base da API:** `http://localhost:8080`
* **Console Web do Banco H2:** `http://localhost:8080/h2-console`
  * **JDBC URL:** `jdbc:h2:mem:pet_adoption`
  * **User Name:** `sa`
  * **Password:** *(deixar em branco)*

#### Credenciais Pré-cadastradas (Modo Demo)

Todas as contas de teste abaixo já iniciam cadastradas no banco com a senha **`123456`**:

| Perfil | E-mail | Senha | Permissões / Papel |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@email.com` | `123456` | Gestão de catálogo de vacinas (`ROLE_ADMIN`) e recursos gerais |
| **Abrigo** | `abrigo@email.com` | `123456` | Publicação de adoções institucionais |
| **Usuário Comum** | `user@email.com` | `123456` | Publicação de adoções individuais e manifestação de interesse |

---

### Opção 2: Modo Padrão (PostgreSQL)

Para rodar com PostgreSQL local ou em produção, é necessário definir as variáveis de ambiente abaixo antes de iniciar a aplicação:

| Variável | Obrigatória | Descrição / Exemplo |
| :--- | :--- | :--- |
| `DB_URL` | Sim | URL JDBC do banco (ex: `jdbc:postgresql://localhost:5432/pet_adoption`) |
| `DB_USERNAME` | Sim | Usuário do PostgreSQL (ex: `postgres`) |
| `DB_PASSWORD` | Sim | Senha do PostgreSQL |
| `JWT_SECRET` | Não | Chave secreta para assinatura dos tokens (possui valor padrão em dev) |
| `JWT_EXPIRATION_MS` | Não | Tempo de expiração do token em ms (padrão: `86400000` / 24h) |

#### Como executar:

* **Pela IDE (IntelliJ IDEA / VS Code):**
  Configure as variáveis acima na **Run/Debug Configuration** da classe `PetAdoptionApplication` e inicie a aplicação pelo botão **Run**.

* **Pelo Terminal no Windows (PowerShell):**
  ```powershell
  $env:DB_URL="jdbc:postgresql://localhost:5432/pet_adoption"
  $env:DB_USERNAME="seu_usuario"
  $env:DB_PASSWORD="sua_senha"
  ./mvnw spring-boot:run
  ```

* **Pelo Terminal no Linux / macOS / Git Bash:**
  ```bash
  export DB_URL=jdbc:postgresql://localhost:5432/pet_adoption
  export DB_USERNAME=seu_usuario
  export DB_PASSWORD=sua_senha
  ./mvnw spring-boot:run
  ```

---

## Como Rodar com o Frontend

### Pré-requisitos

* [Node.js](https://nodejs.org/) versão 18 ou superior *(já inclui o `npm`)*
* [Git](https://git-scm.com/)
* Backend do projeto em execução *(veja a seção **Como Rodar o Backend** acima)*

Para conferir as versões instaladas:

```bash
node -v
npm -v
```

### Passo a passo

1. **Clone o repositório** *(se ainda não tiver)*:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd adoption-hub
   ```

2. **Entre na pasta do frontend:**
   ```bash
   cd frontend
   ```

3. **Instale as dependências:**
   ```bash
   npm install
   ```

4. **Configure a URL da API** *(caso o projeto utilize variável de ambiente)*:
   Crie um arquivo `.env` dentro da pasta `frontend/` com o seguinte conteúdo:
   ```env
   VITE_API_URL=http://localhost:8080
   ```
   > *Ajuste a porta caso o backend esteja rodando em outra porta diferente da `8080`.*

5. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

6. **Acesse no navegador:**
   O terminal exibirá o endereço local da aplicação, normalmente: [http://localhost:5173](http://localhost:5173).

### Scripts disponíveis

| Comando | O que faz |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção na pasta `dist/` |
| `npm run preview` | Pré-visualiza localmente a versão de produção |
| `npm run lint` | Verifica o código com o ESLint |

### Problemas comuns

* **`npm: command not found`:** O Node.js não está instalado ou não foi adicionado ao PATH do sistema.
* **Tela em branco ou erro de rede:** O backend não está em execução ou a URL configurada no `.env` está incorreta.
* **Porta `5173` em uso:** O Vite seleciona outra porta automaticamente; utilize o endereço exibido no terminal.
* **Erro após `npm install`:** Apague a pasta `node_modules` e execute `npm install` novamente.

---

## Principais Recursos e Endpoints

### Autenticação (`/auth`)
* `POST /auth/login` — Autentica usuário/abrigo e retorna o token JWT (`Bearer`).
* `POST /auth/register/user` — Cadastro de novos usuários com endereço.
* `POST /auth/register/shelter` — Cadastro de novos abrigos com endereço.

### Adoções (`/adoptions`)
* `GET /adoptions` — Listagem pública de adoções disponíveis (suporta filtros por espécie, porte, localização, etc.).
* `GET /adoptions/{id}` — Detalhes completos da adoção, pets vinculados, características (`traits`), fotos e histórico de status.
* `POST /adoptions` — Criação de nova adoção *(requer autenticação)*.
* `GET /users/{id}/adoptions` — Lista adoções publicadas por um usuário/abrigo específico.

### Catálogo de Vacinas (`/vaccines`)
* `GET /vaccines` — Lista pública das vacinas cadastradas (cães, gatos ou ambos).
* `POST /vaccines` — Cadastra uma nova vacina no catálogo *(requer `ROLE_ADMIN`)*.

---

## Situações que podem impactar a aplicação

### 1. Aceite simultâneo de interessados na mesma adoção
- **Situação:** o publisher dispara duas requisições de aceite ao mesmo tempo (clique duplo ou dois dispositivos) para interessados diferentes da mesma adoção. Da mesma forma, um usuário clica duas vezes em "manifestar interesse".
- **Problema:** `AdoptionService.acceptInterest()` carrega a `Adoption`, valida `verifyAdoptionStatusIsUp()` e só depois chama `Adoption.startProgress()`. Entre a validação e o commit, a segunda requisição também lê `UP_FOR_ADOPTION` e passa na verificação, e a última gravação vence. `requestAdoption()` tem a mesma falha: consulta `existsByAdoptionIdAndAdopterIdAndStatus` e só depois grava.
- **Impacto:** dois `AdoptionInterest` ficam `ACCEPTED`, o `adopter` da adoção é sobrescrito pelo segundo, o histórico (`StatusChange`) registra duas transições para `IN_PROGRESS` e o usuário pode ter dois interesses `PENDING` na mesma adoção.
- **Mitigação:** `@Version` em `Adoption` (lock otimista): a segunda gravação falha. 
- **Classes:** `Adoption`, `AdoptionService`, `AdoptionInterest`, `GlobalExceptionHandler`.

### 2. Mudança de estado indevida da adoção
- **Situação:** um novo endpoint, ou uma manutenção no código, altera o status de uma adoção já concluída ou cancelada.
- **Problema:** `Adoption.changeStatus()` era público e aceitava qualquer `AdoptionStatus`. As regras de transição ficavam fora da entidade, nos métodos `verifyAdoptionStatus...` do `AdoptionService`, e só protegiam os caminhos que lembraram de chamá-los (`AdoptionService.cancel()`, por exemplo, usava `changeStatus(CANCELED)` direto). Nada impedia `ADOPTED` → `UP_FOR_ADOPTION`.
- **Impacto:** adoção concluída reaberta, pets com `adopted = true` dentro de uma adoção disponível, interesses aceitos sem adoção correspondente e histórico (`StatusChange`) incoerente.
- **Mitigação:** as transições permitidas ficam em `AdoptionStatus.canTransitionTo()`, e `Adoption.changeStatus()` passou a ser privado e a validar a origem.
- **Classes:** `Adoption`, `AdoptionStatus`, `AdoptionService`, `InvalidAdoptionStateException`.

### 3. Controle de acesso e permissões de usuários
- **Situação:** A API possui diferentes tipos de usuários, cada um com permissões específicas para acessar funcionalidades e realizar operações. 
- **Problema:** Sem uma validação adequada de permissões, um usuário poderia tentar acessar recursos de outro usuário ou executar ações que não deveria, como editar ou excluir adoções de terceiros ou acessar funcionalidades exclusivas de administradores. 
- **Impacto:** Isso poderia causar acesso indevido a informações privadas, alterações não autorizadas e comprometimento da segurança da aplicação. 
- **Mitigação:** Foi implementado um controle de autenticação e autorização utilizando Spring Security. O sistema verifica se o usuário está autenticado e se possui a permissão necessária para cada operação. As permissões são separadas de acordo com o tipo de usuário, como administrador e usuário comum. 
- **Classes:** `SecurityConfig`, `JwtAuthenticationFilter`, `JwtService`, `CustomUserDetailsService`, `AuthController`, `AuthService`, `LoginRequest`, `RegisterUserRequest`,  `RegisterShelterRequest`, `AuthResponse`

### 4. Listagem pública sob alto volume de leitura
- **Situação:** `GET /adoptions` é público (`permitAll`) e passa a receber muitos acessos.
- **Problema:** A listagem faz várias consultas ao banco para cada adoção, buscando informações como publicador, pets, fotos, vacinações e endereço. Isso gera muitas consultas desnecessárias (problema N+1). 
- **Impacto:** O excesso de consultas sobrecarrega o banco de dados, aumentando o tempo de resposta e podendo prejudicar outras rotas da API. 
- **Mitigação:** Configurar o hibernate.default_batch_fetch_size=50 para reduzir a quantidade de consultas ao banco. Também definir um limite de 50 itens por página.
- **Classes:** `AdoptionController`, `AdoptionService`, `AdoptionSpecification`, `AdoptionResponse`, `PetResponse`.


### 5. Abrigo falso coletando dados de contato
- **Situação:** alguém se cadastra em `POST /auth/register/shelter` com um CNPJ válido de terceiros, publica adoções atrativas e passa a receber o contato de quem demonstra interesse.
- **Problema:** `AuthService.registerShelter()` cria o `Shelter` ativo imediatamente (`Publisher.active = true`), sem nenhuma aprovação: a validação `@CNPJ` só confere os dígitos e não prova que o abrigo existe. Não há como distinguir um abrigo verificado de um recém-criado. Além disso, `PublisherSummaryResponse` expõe e-mail e telefone de todo publisher em `GET /adoptions` (rota pública), e `InterestResponse` entrega o telefone do adotante ao publisher antes do aceite.
- **Impacto:** golpes (cobrança de "taxa de adoção"), coleta em massa de e-mails e telefones por qualquer visitante, exposição de dados pessoais de quem quer adotar (risco de LGPD) e dano à reputação da plataforma.
- **Mitigação:**
  - `@CNPJ` e unicidade do CNPJ no cadastro, `@PreAuthorize("hasRole('ADMIN')")` já usado em `VaccineController` como modelo de rota administrativa.
  - *Mitigação possível (a aplicar depois):* campo `verified` em `Shelter` (padrão `false`, migration nova) e `canPublish()` exigindo verificação, com 403 em `AdoptionService.create()` para quem ainda não foi aprovado; aprovação manual por administrador e liberar o contato entre as partes só após o aceite, em `GET /adoptions/{id}/contact`, acessível apenas ao dono da adoção e ao adotante aceito; canal de denúncia e desativação de contas suspeitas.
- **Classes:** `Shelter`, `Publisher`, `AuthService`, `AuthController`, `AdoptionService`, `PublisherSummaryResponse`, `InterestResponse`.
## Estrutura de Migrations (Flyway)

```text
src/main/resources/db/migration/
├── postgresql/   # Scripts de produção otimizados para PostgreSQL (V1 a V21)
└── h2/           # Scripts adaptados para H2 + V23__seed_demo_data.sql para o ambiente demo
```
