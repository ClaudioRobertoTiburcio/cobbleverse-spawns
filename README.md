# Cobbleverse – Guia de Spawns e Rankings

Site em português para quem joga **COBBLEVERSE** (modpack de Cobblemon), inclusive quem nunca jogou Minecraft nem Pokémon: **onde cada Pokémon aparece**, **quais são os melhores de cada tipo**, **como jogar com eles**, a **jornada de ginásios** com o level cap e **como conseguir cada item**.

Feito para o COBBLEVERSE 1.8.1 (Cobblemon 1.8.4, Minecraft 1.21.1). Os dados são lidos dos próprios arquivos do modpack.

**🌐 Site:** https://claudiorobertotiburcio.github.io/cobbleverse-spawns/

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

**Pokémon**
- **🔎 Pokémon:** busca, filtro por tipo e raridade e ficha de cada um, com stats, habilidades, EVs que dá ao ser derrotado, **como evolui** (nível, pedra, troca, amizade, horário…), **golpes que aprende** (por nível, TM, ovo, tutor) e **onde achar** (biomas, horário, clima, estruturas…).
- **🌲 Por bioma:** escolha um bioma e veja quem aparece ali, por raridade. Nomes em português com o inglês ao lado.
- **🏆 Melhores por tipo:** ranking com explicação simples do que o número significa e se o Pokémon aparece na natureza.
- **⚔️ Montagens competitivas:** sets do Smogon (golpes, item, natureza, EVs) traduzidos, com **"Como seria a luta"** e dicas escritas para ~150 Pokémon relevantes.

**Jornada e itens**
- **🗺️ Jornada:** ginásios, Elite 4 e campeão de Kanto, Johto, Hoenn e Sinnoh, com checklist salvo no navegador, como achar cada ginásio (item-chave, mapa do cartógrafo e receitas), o time do líder (escondido como spoiler) e os tipos que mais ajudam.
- **🔒 Level cap** de cada ginásio: nível do Pokémon mais forte do seu próximo desafio + 5 (regra do RCT mod). Em Kanto: Brock 25, Misty 30, Surge 40…
- **🎒 Itens:** todos os itens da jornada e uma página para cada um com **como conseguir**: receita, Pokémon que soltam (com a chance), baús e estruturas, recompensa de treinadores e se está à venda na loja do CobbleDollars.

**Para iniciantes**
- **📖 Guia do iniciante:** atributos, tipos, IVs, EVs, natureza, habilidades, itens, golpes e raridade, em linguagem simples.
- **❓ Tutorial** na primeira visita e **tooltips** explicando termos como OU, EVs e Tera.
- **Navegação por páginas:** cada tela tem seu endereço (dá para compartilhar o link), o botão voltar funciona e a ficha tem anterior/próximo e "vistos recentemente".

## De onde vem cada informação

| No site | Fonte | Lido por |
|---|---|---|
| Espécies, stats, tipos, habilidades, EVs | arquivos de espécie do Cobblemon e do datapack do COBBLEVERSE, com as `species_additions` (alterações que o Cobbleverse e os mods fazem, como drops) | `build.py` |
| Como cada Pokémon evolui | `evolutions` dos arquivos de espécie, descritas em português | `learn.py` |
| Golpes que aprende | lista `moves` dos arquivos de espécie; tipo, categoria, poder e precisão do [Pokémon Showdown](https://play.pokemonshowdown.com/data/moves.json) (motor de batalha do Cobblemon) | `learn.py` → `site/learnsets.js` |
| Onde cada Pokémon aparece | `spawn_pool_world` do Cobblemon e do datapack do COBBLEVERSE, grupos de bioma (tags) | `build.py` |
| Nomes em português (golpes, itens, habilidades, naturezas, biomas) | arquivos de idioma `pt_br` do Cobblemon e do Minecraft; grupos de bioma traduzidos à mão | `build.py`, `extras.py` |
| Montagens competitivas | Smogon, via [pkmn/smogon](https://github.com/pkmn/smogon) | `extras.py` |
| "Como seria a luta" (📚) | análises escritas no Smogon, resumidas em português com crédito aos autores | `site/plans.js`, `tools/` |
| Ginásios, Elite 4, campeões e times | advancements do COBBLEVERSE e treinadores do RCT mod (pacote do COBBLEVERSE) | `journey.py` |
| Level cap | `config/rctmod-server.toml` (`initialLevelCap`, `relativeLevelCap`) | `journey.py` |
| Como conseguir itens | receitas, tabelas de loot, drops das espécies e `config/cobbledollars` | `item_sources.py` |

O `build.py` empilha as camadas como o jogo faz: jar do Cobblemon, depois os outros mods e por fim os datapacks; a última camada vence.

## Usar e atualizar

O site já vem com os dados do COBBLEVERSE 1.8.1. Para ver na sua máquina, sirva a pasta `site/`:

```
python -m http.server 8765 --directory site
```

e abra http://localhost:8765. No GitHub, o workflow `.github/workflows/pages.yml` publica a pasta `site/` no GitHub Pages a cada push na `main`.

Para gerar os dados de outra versão do modpack, instale-o pelo app do CurseForge e aponte para a pasta da instância:

```
python build.py "C:\caminho\para\Instances\<nome da instância>"
```

Precisa de internet (para os sets do Smogon). Deve funcionar com versões anteriores que tenham o mesmo formato de arquivos; foi testado na 1.7.31 e na 1.8.1.

### Planos de luta: automáticos e resumos do Smogon

Cada montagem tem uma seção **"Como seria a luta"** com um de dois selos:

- **🤖 automático:** gerado por regras a partir dos golpes. É genérico e pode ter erros.
- **📚 resumo do Smogon:** resumo em português da **análise escrita por jogadores competitivos no Smogon**, com crédito aos autores e link para o original. Fica em [`site/plans.js`](site/plans.js) e tem prioridade sobre o automático.

São resumos curtos, **não traduções integrais**: o texto é dos jogadores do Smogon e não é republicado por inteiro. Cerca de 65% das montagens têm análise escrita; as demais continuam no automático. Para continuar aos poucos:

```
python tools/smogon_analyses.py --next 10          # próximas com análise e sem resumo
python tools/smogon_analyses.py --species garchomp # texto das análises de um Pokémon, para resumir
python tools/plans_todo.py --stats                 # cobertura dos resumos por formato
python tools/plans_todo.py --check                 # confere o plans.js
```

### Estrutura

| Arquivo | O que faz |
|---|---|
| `build.py` | lê a instância do modpack e gera `site/data.js` e `site/journey.js` |
| `extras.py` | traduções, nomes de biomas e estruturas, sets do Smogon |
| `learn.py` | golpes aprendidos (`site/learnsets.js`, carregado só ao abrir uma ficha) e texto das evoluções |
| `journey.py` | jornada (ginásios, times, mapas, level cap) |
| `item_sources.py` | como conseguir cada item (receitas, drops, loot, loja) |
| `tools/` | acompanhamento dos resumos do Smogon |
| `site/` | o site (HTML, CSS e JS, sem dependências) |

## Créditos

- **Pokémon:** © Nintendo / Creatures Inc. / GAME FREAK inc. Sprites carregados da [PokéAPI/sprites](https://github.com/PokeAPI/sprites).
- **Imagens de itens:** itens do Cobblemon pela [PokéAPI/sprites](https://github.com/PokeAPI/sprites); itens do Minecraft pelo [PrismarineJS/minecraft-assets](https://github.com/PrismarineJS/minecraft-assets) (Minecraft © Mojang Studios / Microsoft). As imagens são carregadas por link e não ficam neste repositório; na sua máquina, o `build.py` usa as texturas do próprio modpack (Cobblemon © equipe do Cobblemon).
- **Modpack:** [COBBLEVERSE](https://www.curseforge.com/minecraft/modpacks/cobbleverse-cobblemon), de LUMYVERSE. Espécies, spawns, ginásios, receitas e loot foram extraídos dos arquivos dele e destes mods:
  - [Cobblemon](https://cobblemon.com) (código sob MPL-2.0): espécies, spawns, receitas, idioma pt-BR;
  - Radical Cobblemon Trainers (RCT mod): treinadores, times dos líderes e regra do level cap;
  - Mega Showdown: Mega Stones e suas receitas;
  - LumyMon: itens-chave dos ginásios e cartógrafos;
  - CobbleDollars: loja e banco;
  - Cobblemon Additions, Cobblemon Raid Dens, Legendary Monuments e Repurposed Structures: baús, estruturas e recompensas onde os itens aparecem.
- **Dados dos golpes** (tipo, categoria, poder, precisão): [Pokémon Showdown](https://pokemonshowdown.com), o motor de batalha usado pelo Cobblemon.
- **Montagens e análises competitivas:** [Smogon](https://www.smogon.com/dex/), via [pkmn/smogon](https://github.com/pkmn/smogon). Os autores de cada análise são creditados no próprio resumo, com link para o original.
- **Traduções:** arquivos de idioma pt-BR do Cobblemon e do Minecraft; grupos de bioma e locais especiais traduzidos à mão.

Projeto de fã, sem fins comerciais e sem vínculo com Nintendo, The Pokémon Company, Mojang, Microsoft, a equipe do Cobblemon, LUMYVERSE/COBBLEVERSE ou Smogon. Os direitos de cada conteúdo pertencem aos seus autores.
