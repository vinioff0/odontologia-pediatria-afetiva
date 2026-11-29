# Odontopediatria Afetiva Palhoça

Site institucional estático (HTML, CSS e JavaScript puros). Não tem build nem dependências: a Vercel publica os arquivos como estão.

## Estrutura
- `index.html`: a página
- `assets/`: estilos, scripts, imagens (WebP + JPG de reserva) e ícone
- `robots.txt` e `sitemap.xml`: SEO
- `vercel.json`: cache das imagens e URLs limpas

## Publicar na Vercel
1. Suba esta pasta para um repositório no GitHub (o `index.html` precisa ficar na raiz).
2. Na Vercel: **Add New → Project → Import** o repositório.
3. Framework Preset: **Other**. Build Command e Output Directory: vazios.
4. **Deploy**.

## Ao mudar CSS ou JS (importante)
No `index.html`, troque o número `?v=20261129c` dos quatro arquivos (`sites-incriveis.css`, `site.css`,
`sites-incriveis.js`, `site.js`) por um novo, por exemplo `?v=20261205a`. Isso obriga o navegador de quem
já visitou o site a baixar o CSS novo. Sem isso, o HTML novo pode aparecer com o CSS antigo e os ícones
ficam desproporcionais. O `vercel.json` também impede que CSS e JS fiquem guardados no cache.

## Se o site ganhar domínio próprio
Troque `https://odontologiaafetiva.vercel.app` pelo novo endereço em: `index.html` (canonical, og:url, og:image e dados estruturados), `robots.txt` e `sitemap.xml`.

## Fontes das informações (consultadas em 29/11/2026)
- Instagram oficial @palhoca.odontopediatriafetiva: bio com "Prevenção | Ortodontia | Sedações".
- Site da rede (odontopediatriaafetiva.com.br): Dra. Morgana, odontopediatra da unidade Palhoça; endereço, telefone e estacionamento.
- Google Maps (perfil "Odontopediatria Afetiva - Palhoça"): nota 5,0 com 344 avaliações; termos mais citados nas avaliações.

## Imagens
O site usa somente as duas fotos reais fornecidas (menina com laser e menino na cadeira) e ilustrações em SVG.
As imagens geradas por IA foram retiradas da pasta publicada (estão em `imagens-ia-nao-publicar/`, fora do site)
para não serem confundidas com registros reais da clínica. Fotos oficiais novas podem entrar na galeria e no pico.

## Pendências de conteúdo (dependem da clínica)
- Logotipo oficial (hoje há uma marca provisória em SVG).
- Dra. Morgana: sobrenome, CRO/SC, formação e foto autorizada.
- Depoimentos literais: só com autorização dos autores.
- Validar as descrições curtas de Prevenção, Ortodontia e Sedações.
- A nota e a quantidade de avaliações mudam com o tempo: revisar o texto "mais de 340 avaliações" periodicamente.
