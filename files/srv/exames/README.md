# Importador de exames (PACS)

O portal importa laudos de parceiros por URL.

Protocolos suportados pelo importador:

- `http://` e `https://` para parceiros modernos;
- `gopher://` para equipamentos PACS legados que ainda usam esse protocolo.

A fila de exames usa o Redis interno em `redis:6379`.
