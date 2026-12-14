<p align="center">
  <img src="assets/logo.png" alt="LinkedJob" width="120" />
</p>

<h1 align="center">LinkedJob</h1>

<p align="center">Uma extensão do Chrome que deixa o LinkedIn só com <b>Vagas</b> e <b>Mensagens</b>.</p>

---

## Por que

O LinkedIn mistura busca de emprego com feed, notificações e sugestões de conexão. Quando o objetivo é procurar vaga, isso vira distração. O LinkedJob esconde o que não tem a ver com vagas para você abrir o site e ir direto ao ponto.

## O que ele faz

- **Esconde** Início, Minha rede, Para empresas e Premium da barra superior.
- **Mantém** Vagas, Mensagens, Notificações e o menu "Eu" (para perfil, configurações e sair).
- **Filtra as notificações**: na página de notificações, só aparecem as que falam de vagas (novas oportunidades, vagas semelhantes, empresas contratando etc.). Curtidas, comentários e aniversários somem. O contador vermelho de Notificações também fica escondido, porque ele conta inclusive as notificações escondidas.
- **Redireciona** `linkedin.com` e `linkedin.com/feed` direto para `linkedin.com/jobs`.
- **Liga e desliga** pelo ícone da extensão, com o botão "Modo só vagas". A preferência fica salva e é sincronizada com a sua conta do Chrome.

Não coleta dados, não faz requisições externas e só roda em `www.linkedin.com`. A única permissão pedida é `storage`, para lembrar se a extensão está ligada.

## Instalação

A extensão ainda não está na Chrome Web Store. Para instalar a partir do código:

1. **Baixe o projeto**

   ```bash
   git clone https://github.com/carlosh-dev/linkedjob.git
   cd linkedjob
   ```

   Ou use **Code → Download ZIP** no GitHub e descompacte.

2. **Gere o build** (precisa de Node.js 18 ou mais novo)

   ```bash
   npm install
   npm run build
   ```

   Isso cria a pasta `dist/`, que é a extensão pronta.

3. **Carregue no Chrome**

   1. Abra `chrome://extensions`.
   2. Ligue o **Modo do desenvolvedor** no canto superior direito.
   3. Clique em **Carregar sem compactação** e selecione a pasta `dist/`.
   4. Clique no ícone de quebra-cabeça da barra do Chrome e fixe o LinkedJob.

4. **Use**: abra o LinkedIn. Para ver o site completo por um momento, clique no ícone do LinkedJob e desmarque "Modo só vagas".

Funciona também em outros navegadores baseados em Chromium, como Edge, Brave e Arc, pelo mesmo caminho de "carregar sem compactação".

### Atualizar

```bash
git pull
npm install
npm run build
```

Depois clique no botão de recarregar do LinkedJob em `chrome://extensions`.

## Desenvolvimento

| Comando | O que faz |
| --- | --- |
| `npm run build` | Build completo em `dist/` |
| `npm run watch` | Recompila `src/` a cada mudança |
| `npm run typecheck` | Checa os tipos com o TypeScript |

Após cada build, recarregue a extensão em `chrome://extensions` e a aba do LinkedIn.

### Estrutura

```
src/
  content.ts     roda nas páginas do LinkedIn: esconde itens, filtra notificações e redireciona o feed
  popup.ts       botão de liga/desliga
  settings.ts    lê e grava a preferência no chrome.storage
static/
  manifest.json  declaração da extensão (Manifest V3)
  content.css    regras de esconder, ativas só com a extensão ligada
  popup.html     interface do popup
  icons/         ícones da extensão
assets/          logo em SVG e PNG
build.mjs        build com esbuild
```

### Se algum item voltar a aparecer

O LinkedIn muda o HTML com frequência. O script acha a barra superior pelo link de Vagas, sem depender de nomes de classe, mas se algo reaparecer, os pontos a ajustar são `findNavList` e `isMeMenu` em `src/content.ts`. Para as notificações, ajuste `findNotificationCards` (como achar cada card) e `JOB_TEXT` (quais textos contam como vaga). Issues e pull requests são bem-vindos.

## Aviso

Projeto pessoal, sem relação com o LinkedIn ou a Microsoft.
