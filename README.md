# Cobbleverse – Guia de Spawns e Rankings

Site estático, em português, para jogadores (inclusive quem nunca jogou Minecraft nem Pokémon) consultarem **onde cada Pokémon aparece**, **quais são os melhores de cada tipo** e **como jogar com eles** num modpack de Cobblemon. Testado com COBBLEVERSE 1.8.1 (Cobblemon 1.8.4, Minecraft 1.21.1).

**Site online:** https://claudiorobertotiburcio.github.io/cobbleverse-spawns/

## Como é

| | |
|---|---|
| ![Lista de Pokémon](docs/img/01-lista.png) | ![Ficha do Garchomp com montagens e plano de batalha](docs/img/02-garchomp.png) |
| **Lista:** busca e filtros por tipo e raridade | **Ficha:** stats, dica de jogo, montagens do Smogon e "Como seria a luta" |
| ![Pokémon por bioma](docs/img/03-bioma.png) | ![Melhores por tipo](docs/img/04-ranking.png) |
| **Por bioma:** quem aparece onde, por raridade | **Melhores por tipo:** ranking com explicação simples |
| ![Guia do iniciante](docs/img/05-guia.png) | ![Tutorial na primeira visita](docs/img/06-tutorial.png) |
| **Guia do iniciante:** atributos, tipos, IVs, EVs… | **Tutorial** que abre na primeira visita |

## O que tem

- **Pokémon:** busca, filtro por tipo e raridade, stats, onde achar (biomas, horário, clima…) e como jogar.
- **Por bioma:** escolha um bioma e veja quem aparece, por raridade. Nomes em português com o inglês ao lado.
- **Melhores por tipo:** ranking com explicação simples do que o número significa e se o Pokémon aparece na natureza.
- **Guia do iniciante:** atributos, tipos, IVs, EVs, natureza, habilidades, itens, golpes, raridade.
- **Jornada:** linha do tempo de ginásios, Elite 4 e campeão de Kanto, Johto, Hoenn e Sinnoh, com checklist salvo no navegador. Para cada ginásio mostra o item-chave e o mapa do cartógrafo (com a receita), a mesa de cartografia da região, o time do líder (lido dos arquivos do RCT mod) e os tipos que mais ajudam. Gerada pelo `journey.py` a partir da instância do modpack; Johto, Hoenn e Sinnoh vêm dos pacotes opcionais em `datapacks/extra`.
- **Como conseguir cada item:** o item que o Pokémon do líder segura (Hard Stone, Miracle Seed, Leftovers…) é clicável e abre uma página (`#/item/…`) com a **receita** (se dá para fazer), os **Pokémon que o soltam** e com que chance, os **baús e estruturas** onde aparece, a **recompensa de treinadores** e se está à **venda na loja** do CobbleDollars. Tudo é lido dos arquivos do modpack pelo `item_sources.py` (receitas, loot tables, drops das espécies e `config/cobbledollars`). Lojas ou eventos personalizados do servidor não aparecem.
- **Aba Itens (`#/itens`):** lista todos os itens da jornada (os que os líderes seguram e os itens-chave dos ginásios), com busca e filtro por forma de conseguir (🔨 fazer, 🎁 cai de Pokémon, 📦 baús, 🛒 loja). Não depende de abrir o time do líder (que é spoiler).
- **Level cap:** cada ginásio mostra o level cap que você terá enquanto ele for o seu próximo desafio. A regra vem do RCT mod (`config/rctmod-server.toml`, seção `[Players]`): **nível do Pokémon mais forte do próximo treinador + `relativeLevelCap` (5)**; o primeiro treinador nunca fica abaixo de `initialLevelCap` (20). Em Kanto: Brock 25, Misty 30, Surge 40… O valor é lido do arquivo; o servidor pode ter outro.
- **Imagens dos itens:** no site publicado vêm de links públicos, sem copiar arquivos para este repositório: itens do Cobblemon da [PokéAPI](https://github.com/PokeAPI/sprites) e itens do Minecraft do [PrismarineJS/minecraft-assets](https://github.com/PrismarineJS/minecraft-assets) (texturas © Mojang). Na sua máquina, `build.py` também extrai as texturas do modpack para `site/icons/` (não versionadas) e elas têm prioridade. Itens exclusivos do modpack (como os itens-chave dos ginásios) ficam sem imagem no site publicado.
- **Tutorial** na primeira visita (botão "Ver tutorial" para rever).
- **Páginas com endereço próprio:** cada tela tem seu link (`#/pokemon/garchomp`, `#/bioma?b=…`, `#/ranking`, `#/guia`), então o botão voltar do navegador ou do mouse funciona, a rolagem volta de onde você estava, os filtros ficam na URL (dá para compartilhar o link) e a ficha tem migalhas, anterior/próximo e "vistos recentemente".
- **Montagens do Smogon** (golpes, item, natureza, EVs) traduzidas, e dicas escritas à mão para ~150 Pokémon relevantes (`site/guides.js`).

## Usar o site

O `site/data.js` já vem gerado para o COBBLEVERSE 1.8.1. Basta servir a pasta `site/`:

```
python -m http.server 8765 --directory site
```

Abra http://localhost:8765. No GitHub, o workflow `.github/workflows/pages.yml` publica a pasta `site/` no GitHub Pages a cada push na `main`.

## Planos de luta: automáticos e resumos do Smogon

Cada montagem tem uma seção **"Como seria a luta"** com um de dois selos:

- **🤖 automático:** gerado por regras a partir dos golpes. É genérico e pode ter erros.
- **📚 resumo do Smogon:** resumo em português da **análise escrita por jogadores competitivos no Smogon**, com crédito aos autores e link para o original. Fica em [`site/plans.js`](site/plans.js) e tem prioridade sobre o automático.

O conteúdo desses resumos vem exclusivamente da análise do Smogon (via [pkmn/smogon](https://github.com/pkmn/smogon)), e não de conhecimento próprio. São resumos curtos e simplificados, **não traduções integrais**: o texto é de autoria dos jogadores do Smogon, então ele não é republicado por inteiro. Cerca de 65% das montagens têm análise escrita; as demais continuam no automático.

Para ler os textos e continuar aos poucos:

```
python tools/smogon_analyses.py --coverage         # quantas montagens têm análise escrita
python tools/smogon_analyses.py --next 10          # próximas com análise e sem resumo
python tools/smogon_analyses.py --species garchomp # texto das análises de um Pokémon, para resumir
python tools/plans_todo.py --stats                 # cobertura dos resumos por formato
python tools/plans_todo.py --check                 # confere o plans.js (autores, montagem existe, termos traduzidos)
```

O formato do `plans.js` está explicado no comentário no topo do arquivo.

## Gerar dados para outra versão do modpack

Instale o modpack pelo app do CurseForge e rode, apontando para a pasta da instância:

```
python build.py "C:\caminho\para\Instances\<nome da instância>"
```

O `build.py` empilha as camadas como o jogo faz (jar do Cobblemon, outros mods, datapacks em ordem alfabética; a última vence) e gera `site/data.js`. Também baixa os sets do Smogon (precisa de internet) e lê os idiomas pt-BR do Cobblemon e do Minecraft. Deve funcionar com versões anteriores desde que os arquivos tenham o mesmo formato (`data/*/species`, `data/*/spawn_pool_world`); só foi testado na 1.7.31 e na 1.8.1.

## Fontes e licenças

- Dados de espécies, spawns e traduções: lidos dos arquivos do Cobblemon (código sob MPL-2.0) e do datapack do COBBLEVERSE. Não são distribuídas texturas, modelos nem sons.
- Sets competitivos: [Smogon](https://www.smogon.com/dex/) via [pkmn/smogon](https://github.com/pkmn/smogon).
- Sprites: [PokéAPI/sprites](https://github.com/PokeAPI/sprites), carregados da internet na hora.
- Projeto de fã, sem vínculo com Cobblemon, COBBLEVERSE, Smogon ou Nintendo. Respeite as licenças desses projetos.
