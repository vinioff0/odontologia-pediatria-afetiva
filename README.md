# Odontopediatria Afetiva Palhoça

Site institucional estático (HTML, CSS e JavaScript puros). Não tem build nem dependências.

## Estrutura
- `index.html`: a página
- `assets/`: estilos, scripts e imagens

## Publicar na Vercel
1. Suba esta pasta para um repositório no GitHub (o `index.html` precisa ficar na raiz do repositório).
2. Na Vercel: **Add New → Project → Import** o repositório.
3. Framework Preset: **Other**. Build Command: vazio. Output Directory: vazio (raiz).
4. Clique em **Deploy**.

## Depois de publicar
Troque `og:image` e `og:url` no `<head>` do `index.html` pela URL definitiva (procure por `DEPLOY STEP`).

## Pendências de conteúdo
- Logotipo oficial (hoje há uma marca provisória em SVG).
- Seções Equipe e Depoimentos: prontas no código, com o atributo `hidden`. Remova o `hidden` quando houver dados reais.
- Descrições dos serviços (Prevenção, Ortodontia, Sedações): validar com a clínica.
