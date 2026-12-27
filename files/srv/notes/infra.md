# Notas de infraestrutura — web01

- Portal: Node.js 20 + Express em `/app`, executado pelo usuário `www`.
- Banco: MongoDB em `db:27017` (rede interna, sem porta publicada).
- Fila de exames: Redis interno em `redis:6379`, sem senha.
- Backups: `/var/backups/medcare.tar.gz`.
- Sincronização: `/usr/local/bin/medsync` (restore de backup).
- Acesso administrativo: `dra.helena@medcare.local` (chave SSH em `/home/dra.helena/.ssh`).
