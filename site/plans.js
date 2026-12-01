// Resumos em português das ANÁLISES ESCRITAS DO SMOGON, por Pokémon e montagem. Têm prioridade sobre o plano automático.
//
// Regra: o conteúdo vem da análise do Smogon (python tools/smogon_analyses.py --species <id>), não de conhecimento próprio.
// São resumos curtos e simplificados, com crédito aos autores e link para o original. Não são traduções integrais.
//
// Formato (JSON estrito, sem vírgula sobrando):
//   "id-da-especie": { "Nome da montagem": {
//       "autores": ["quem escreveu no Smogon"],
//       "resumo": "papel da montagem", "passos": ["...", "..."], "parceiros": "...", "cuidado": "..." } }
// - O nome da montagem é o do Smogon (o mesmo do card). Se houver nomes iguais em formatos diferentes, use "formato:Nome".
// - Markup: **negrito** e [[Nome em inglês]] para golpe, item ou habilidade (vira tradução + tooltip).
// - Para ver o que falta e conferir erros:  python tools/plans_todo.py   (e tools/smogon_analyses.py para ler os textos)
window.PLANS = {
  "garchomp": {
    "TankChomp": {
      "autores": ["Dead by Daylight", "heap"],
      "resumo": "Papel segundo o Smogon: **peça defensiva**. Ele coloca [[Stealth Rock]] e [[Spikes]], tem bom tipo e bons atributos de defesa, e usa [[Dragon Tail]] para impedir que o adversário se fortaleça.",
      "passos": [
        "Use [[Dragon Tail]] contra Pokémon que tentam se fortalecer (por exemplo com Swords Dance): o golpe tira o adversário de campo, e quem não tem [[Heavy-Duty Boots]] ainda sofre o dano das armadilhas ao voltar.",
        "[[Rough Skin]] junto com [[Rocky Helmet]] machuca quem encosta nele. O Smogon destaca que isso castiga quem usa Rapid Spin para remover as suas armadilhas, e quem usa U-turn sem pensar.",
        "Tera (se o seu servidor tiver): Tera Fantasma impede o Rapid Spin, tira as fraquezas a Gelo e Fada e dá imunidade a Lutador. Tera Aço ajuda contra Pokémon de Fada e resiste a Gelo.",
        "Os EVs dessa montagem servem para ele ficar mais rápido que o Raging Bolt."
      ],
      "parceiros": "Funciona bem em times de **equilíbrio**. O Smogon cita Gholdengo, Zamazenta, Slowking de Galar, Pecharunt e Moltres como parceiros, porque cobrem os adversários de Gelo e Fada que o machucam.",
      "cuidado": "Ele sofre com golpes de **Gelo** (Kyurem, Darkrai, Dragonite com Ice Spinner) e com Pokémon de **Fada** (Clefable, Hatterene)."
    },
    "Swords Dance": {
      "autores": ["Dead by Daylight", "heap"],
      "resumo": "Papel segundo o Smogon: **varredor** (sweeper). Ele se fortalece e depois derruba o time adversário.",
      "passos": [
        "[[Swords Dance]] sobe o Ataque e [[Scale Shot]] sobe a Velocidade. Com isso ele passa na frente de muitos Pokémon rápidos (o Smogon cita Dragapult, Weavile e Meowscarada).",
        "[[Earthquake]] e [[Scale Shot]] (Terra e Dragão) acertam a maior parte do jogo e já têm chance de derrubar de um golpe Pokémon como Dragonite e Kyurem, mesmo antes de se fortalecer.",
        "[[Fire Fang]] serve para ameaçar Corviknight e Skarmory depois do Swords Dance, e também o Scizor. No lugar dele pode-se usar [[Dragon Tail]] para tirar de campo quem acumula defesa.",
        "Tera (se o seu servidor tiver): Tera Fogo vira o jogo contra Fada e Gelo e protege de Will-O-Wisp. Tera Fantasma ajuda contra golpes de Lutador."
      ],
      "parceiros": "Gosta de times **ofensivos** com armadilhas (Stealth Rock e Spikes) colocadas por parceiros como Great Tusk e Glimmora, que ajudam a derrubar adversários mais resistentes. O Smogon cita também Gholdengo, Iron Valiant, Kingambit e Ogerpon-W.",
      "cuidado": "Pokémon muito rápidos (Iron Valiant com Booster Energy, Enamorus e Darkrai com Choice Scarf) passam na frente dele e o derrubam de um golpe."
    }
  },
  "ninetales": {
    "Sun Setter": {
      "autores": ["arnimacarni"],
      "resumo": "Papel segundo o Smogon: **criador de sol** (sun setter) e apoio. Ele é mais rápido que o Torkoal, o outro criador de sol, e ameaça já no primeiro turno. Os golpes de apoio dão valor depois. Obs. dos dados do jogo: [[Drought]] é a habilidade **oculta** do Ninetales.",
      "passos": [
        "[[Weather Ball]] é o ataque principal e confiável (preferido na versão mais resistente). A versão ofensiva usa [[Overheat]] com Ataque Especial no máximo, para derrubar de um golpe alvos como o Great Tusk.",
        "[[Encore]] prende o adversário em um golpe inútil, abre espaço para um aliado entrar ou se fortalecer e impede que o Ninetales vire alvo fácil de quem se fortalece.",
        "[[Will-O-Wisp]] neutraliza atacantes físicos (Great Tusk, Dragonite) e enfraquece Pokémon mais resistentes. Versões ofensivas podem trocá-lo por [[Scorching Sands]] para acertar quem resiste a Fogo.",
        "[[Healing Wish]] é o último recurso: quando ele já está desgastado, sacrifica-se para que um aliado entre em segurança e com a vida restaurada.",
        "Tera (se o seu servidor tiver): Fantasma contra o Zamazenta e para bloquear Rapid Spin. Voador contra Pokémon de Terra. Planta para resistir a golpes de Água."
      ],
      "parceiros": "É o centro dos times de **sol**: combina com Pokémon que ficam mais fortes ou rápidos no sol (Walking Wake, Raging Bolt, Venusaur, Iron Moth). Como ele não coloca nem remove armadilhas, o Smogon sugere Great Tusk, Hatterene e Cinderace para isso.",
      "cuidado": "O Tyranitar pode anular o sol dele. E como ele é frágil, o time precisa de alguém que controle as armadilhas do campo."
    },
    "Aurora Veil": {
      "autores": ["FayaWizard"],
      "resumo": "Papel segundo o Smogon: **abertura** (lead) que cria a barreira [[Aurora Veil]]. Esta montagem é do **Ninetales de Alola** (Gelo e Fada). Com a neve da habilidade, ele monta a barreira em um turno só, o que o deixa na frente de outros que levam dois turnos.",
      "passos": [
        "[[Snow Warning]] cria a neve que permite usar [[Aurora Veil]]. Se a montagem tiver [[Snowscape]], ele refaz a neve quando outro Pokémon troca o clima.",
        "[[Encore]] trava adversários que tentam se fortalecer e dá turnos livres para os seus parceiros se prepararem.",
        "[[Freeze-Dry]] é o ataque principal contra Landorus-T, Samurott de Hisui, Gliscor e Pelipper (que apaga a neve). [[Moonblast]] é o segundo ataque, mais forte contra Darkrai, Zamazenta e Weavile.",
        "Se a montagem tiver [[Roar]], ele serve contra times ofensivos para tirar de campo quem está se fortalecendo.",
        "Ele quase nunca precisa usar Tera. Tera Água serve para tirar as fraquezas a Fogo e Aço."
      ],
      "parceiros": "Fica ótimo em times de **ofensiva total**: Kyurem (com Dragon Dance), Zamazenta, Kingambit e Raging Bolt aproveitam a barreira para se fortalecer. O Great Tusk ajuda a remover armadilhas e o Manaphy aguenta golpes de Aço e Fogo.",
      "cuidado": "O maior problema é o Cinderace, que resiste aos golpes dele e pode roubar a barreira com Court Change. Pokémon de Aço (Gholdengo, Scizor) e o Iron Moth também ignoram os ataques dele, e o Corviknight remove a barreira com Defog."
    }
  }
};
