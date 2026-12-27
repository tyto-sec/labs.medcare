# MedCare Clínica Digital — laboratório CTF

Laboratório de segurança ofensiva ambientado em uma clínica médica fictícia.
O alvo é o portal institucional da **MedCare Clínica Digital**, com área do
paciente, API REST, MongoDB, Redis interno e um servidor Linux (`web01`).

O objetivo é percorrer uma cadeia encadeada de falhas reais:

1. injeção NoSQL no login da API;
2. IDOR no prontuário eletrônico;
3. SSRF para o Redis interno e escrita de chave SSH;
4. escalada de privilégio local até `root`.

> **Aviso de spoiler:** a resolução completa, com payloads e comandos na ordem
> exata, está em [`SOLUTION.md`](./SOLUTION.md). Leia apenas se quiser ver as
> respostas.

---

## Requisitos

- Docker Engine 24+ com o plugin `docker compose`.
- Portas livres no host: `8080` (HTTP) e `2222` (SSH).
- Nenhuma dependência de internet em runtime: tudo é resolvido na build.

## Subir o laboratório

```bash
docker compose up -d --build
```

A primeira subida baixa as imagens, instala as dependências, compila o binário
de sincronização, cria os usuários do sistema, gera as chaves SSH e popula o
MongoDB. Para customizar portas ou o segredo de sessão, copie `.env.example`
para `.env` antes de subir. Aguarde o `web` ficar saudável:

```bash
docker compose ps
```

Quando o serviço `web` estiver `Up`, acesse:

- Portal: <http://localhost:8080>
- API: <http://localhost:8080/api/...>
- SSH: `localhost:2222`

## Portas publicadas

| Serviço | Porta no host | Porta no container | Observação |
|---------|---------------|--------------------|------------|
| web (HTTP) | `8080` | `3000` | portal + API |
| web (SSH)  | `2222` | `22`   | acesso ao `web01` |
| MongoDB    | — | `27017` | somente rede interna |
| Redis      | — | `6379`  | somente rede interna |

As portas `80`, `443`, `3306` e `5432` do host não são utilizadas.

## Vhosts (opcional)

O portal responde em `localhost`. Para usar os nomes previstos no cenário,
adicione ao `/etc/hosts`:

```text
127.0.0.1 medcare.local api.medcare.local
```

Depois acesse <http://medcare.local:8080> e <http://api.medcare.local:8080>.
A aplicação serve o site e a API em ambos os nomes.

## Contas e contexto

O portal possui uma área restrita para a equipe. As contas existentes são:

| Usuário | Papel | E-mail |
|---------|-------|--------|
| `r.souza` | Recepção | `r.souza@medcare.local` |
| `dra.helena` | Cardiologia / coordenação | `dra.helena@medcare.local` |

As senhas **não** são divulgadas. O vetor de entrada é a API de login do
portal, que recebe JSON.

## Como jogar

1. Explore o portal e a área do paciente.
2. Inspecione o JavaScript do front-end e a API REST.
3. Siga as pistas do próprio site (páginas públicas, e-mails de contato e
   prontuário).
4. Cada etapa tem uma evidência objetiva de sucesso; não é necessário brute
   force, wordlist ou adivinhação de nomes de arquivo.

## Resetar o laboratório

```bash
docker compose down -v
docker compose up -d --build
```

O `down -v` remove os volumes (MongoDB e chaves SSH compartilhadas). A nova
subida recria exatamente o estado inicial.

## Estrutura

```text
.
├── docker-compose.yml
├── README.md
├── SOLUTION.md
├── .env.example
├── app/          # portal Node.js/Express, Dockerfile, binário medsync
├── db/           # schema e seed do MongoDB
├── files/        # notas de infra, documentação de exames e backup
└── scripts/      # entrypoint do container web
```

## Regras

- Execute o laboratório apenas na sua máquina ou em ambiente autorizado.
- Não ataque serviços fora do escopo deste compose.
- O objetivo termina na leitura de `/root/flag.txt` no container `web`.

Bom desafio.
