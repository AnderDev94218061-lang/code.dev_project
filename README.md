# Biblioteca Acadêmica

Biblioteca privada publicada no Netlify, com acesso por chave compartilhada e sessão segura.

Site: `https://biblibookpdf.netlify.app`

## Configuração no Netlify

Defina estas variáveis de ambiente na configuração do projeto:

- `ACCESS_KEY`: chave entregue apenas às pessoas convidadas.
- `SESSION_SECRET`: valor longo e aleatório usado para assinar as sessões.
- `PDF_LIVRO_BASE_URL`: URL privada ou pública do livro base.
- `PDF_APOSTILA_CALCULO_URL`: URL da apostila de cálculo.
- `PDF_FISICA_EXPERIMENTAL_URL`: URL do guia de física.

Por compatibilidade, `SENHA_TURMA` também é aceita quando `ACCESS_KEY` não estiver definida. Nenhuma chave deve ser adicionada aos arquivos do projeto.
