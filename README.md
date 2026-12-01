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
- **Tutorial** na primeira visita (botão "Ver tutorial" para rever).
- **Montagens do Smogon** (golpes, item, natureza, EVs) traduzidas, e dicas escritas à mão para ~150 Pokémon relevantes (`site/guides.js`).

## Usar o site

O `site/data.js` já vem gerado para o COBBLEVERSE 1.8.1. Basta servir a pasta `site/`:

```
python -m http.server 8765 --directory site
```

Abra http://localhost:8765. No GitHub, o workflow `.github/workflows/pages.yml` publica a pasta `site/` no GitHub Pages a cada push na `main`.

## Planos de luta: automáticos e revisados à mão

Cada montagem do Smogon tem uma seção **"Como seria a luta"**. Por padrão ela é **gerada por regras** a partir dos golpes (selo 🤖 *automático*): é genérica e pode ter erros. Aos poucos, os planos são **escritos e revisados à mão** em [`site/plans.js`](site/plans.js) (selo ✍️ *revisado à mão*), e esses têm prioridade sobre o automático.

Para acompanhar e continuar:

```
python tools/plans_todo.py              # próximos 10 a escrever, por prioridade
python tools/plans_todo.py --species garchomp   # montagens de um Pokémon e quais já foram revisadas
python tools/plans_todo.py --stats      # cobertura por formato
python tools/plans_todo.py --check      # confere o plans.js (montagem existe? [[termo]] tem tradução?)
```

O formato do `plans.js` está explicado no comentário no topo do arquivo. Para corrigir um plano, edite a entrada dele e rode o `--check`.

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
