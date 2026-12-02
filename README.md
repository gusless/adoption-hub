# Pet Adoption API

API RESTful desenvolvida em Java e Spring Boot 4 para gerenciamento de adoção responsável de animais, conectando tutores individuais e abrigos a potenciais adotantes.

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

> *Seção em construção.*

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

> *Seção em construção.*

## Estrutura de Migrations (Flyway)

```text
src/main/resources/db/migration/
├── postgresql/   # Scripts de produção otimizados para PostgreSQL (V1 a V21)
└── h2/           # Scripts adaptados para H2 + V22__seed_demo_data.sql para o ambiente demo
```