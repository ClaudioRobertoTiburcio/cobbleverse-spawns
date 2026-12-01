// Planos de luta revisados à mão. Têm prioridade sobre o plano automático do app.js.
//
// Formato (JSON estrito, sem vírgula sobrando):
//   "id-da-especie": { "Nome da montagem": { "posicao": "...", "passos": ["...", "..."], "cuidado": "..." } }
// - O nome da montagem é o do Smogon (o mesmo que aparece no card). Se duas montagens tiverem o mesmo nome em
//   formatos diferentes, use "formato:Nome" (ex.: "ou:Swords Dance").
// - Markup: **negrito** e [[Nome em inglês]] para golpe, item ou habilidade (vira tradução + tooltip).
// - Para ver o que falta e conferir erros:  python tools/plans_todo.py
window.PLANS = {
  "garchomp": {
    "TankChomp": {
      "posicao": "**Primeiro do time (lead).** Aguenta bem golpes físicos e tem armadilhas para colocar, então abre a luta e prepara o terreno para o resto do time.",
      "passos": [
        "Entre logo no começo e use [[Stealth Rock]]. É o golpe mais importante dele: toda vez que o adversário trocar de Pokémon, ele leva dano (mais ainda se for de Fogo, Voador, Inseto ou Gelo).",
        "Se ele continuar vivo e o adversário seguir trocando, coloque também [[Spikes]] (até 3 camadas, cada uma machuca mais). Não afeta Pokémon voadores nem os que têm a habilidade Levitate.",
        "Contra quem ataca com golpes de contato, [[Rough Skin]] e [[Rocky Helmet]] machucam o atacante só por encostar nele. Isso desgasta Pokémon físicos ao longo da luta.",
        "Use [[Dragon Tail]] em um Pokémon que acabou de se fortalecer (por exemplo com Swords Dance): o adversário é trocado à força, perde os aumentos e ainda leva dano das pedras e espinhos. Atenção: o Dragon Tail age por último no turno.",
        "Quando precisar causar dano de verdade, use [[Earthquake]]. É super eficaz contra Aço, Fogo, Elétrico, Veneno e Pedra. Não acerta Pokémon voadores."
      ],
      "cuidado": "Ele é fraco contra Gelo (dano 4 vezes maior), Dragão e Fada. Também não tem nenhum golpe para recuperar vida, então não fique entrando em todo golpe: cumpra o papel de abertura e deixe outro Pokémon assumir."
    },
    "Swords Dance": {
      "posicao": "**Guarde para o meio ou o fim da luta.** Entre quando um dos seus Pokémon cair, ou quando o adversário não consiga te machucar muito, prepare-se e comece a eliminar o time inimigo.",
      "passos": [
        "Entre em um momento seguro, por exemplo quando o adversário trocar ou usar um golpe ao qual você resiste. Use [[Swords Dance]] uma vez: o Ataque sobe muito.",
        "Com o Ataque alto, bata com [[Earthquake]] em tudo que não voe nem tenha Levitate.",
        "Use [[Scale Shot]] (golpe de Dragão que acerta várias vezes seguidas) contra quem resiste a Terra ou é imune a ele. Com [[Loaded Dice]] ele acerta 4 ou 5 vezes. Depois de usar, a Velocidade sobe, mas a Defesa cai.",
        "O último golpe é uma escolha: [[Fire Fang]] ajuda contra Planta e Inseto, que resistem a Earthquake. [[Dragon Tail]] serve para forçar a troca de um Pokémon que está te atrapalhando."
      ],
      "cuidado": "Como a Defesa dele cai com o Scale Shot e ele não tem como se curar, evite ficar apanhando. Gelo, Dragão e Fada são os tipos que mais machucam, então troque se o adversário tiver um golpe assim."
    }
  },
  "ninetales": {
    "Sun Setter": {
      "posicao": "**Primeiro do time.** O papel dele é abrir a luta, criar sol e depois se sacrificar para ajudar um aliado.",
      "passos": [
        "Importante: [[Drought]] é a habilidade **oculta** do Ninetales. Se o seu tiver [[Flash Fire]], o sol não aparece. Confira a habilidade antes de montar essa estratégia.",
        "Ao entrar, [[Drought]] cria sol. Com [[Heat Rock]], o sol dura 8 turnos em vez de 5. No sol, os golpes de Fogo ficam mais fortes e os de Água ficam mais fracos.",
        "Use [[Will-O-Wisp]] em adversários que batem com golpes físicos: a queimadura corta o Ataque deles pela metade e causa dano a cada turno.",
        "Use [[Encore]] quando o adversário usar um golpe de status ou de preparação: ele fica preso repetindo esse golpe por alguns turnos, e você aproveita para trocar por um aliado forte.",
        "Se precisar atacar, [[Weather Ball]] vira um golpe de Fogo bem forte no sol. [[Overheat]] é ainda mais forte, mas baixa o seu Ataque Especial a cada uso.",
        "[[Healing Wish]] é o último recurso: o Ninetales desmaia, mas o próximo Pokémon que entrar volta com a vida cheia e sem problemas de status. Use quando ele já estiver quase caindo e um aliado importante estiver ferido."
      ],
      "cuidado": "Ele é frágil. Golpes de Água, Terra e Pedra o machucam muito, e se o adversário também criar um clima (chuva, areia), o seu sol some."
    },
    "Aurora Veil": {
      "posicao": "**Primeiro do time.** Esta montagem é do **Ninetales de Alola** (Gelo e Fada, não o de Fogo). Ele abre a luta criando uma barreira que protege o time inteiro.",
      "passos": [
        "Ao entrar, [[Snow Warning]] faz nevar. A neve é a condição para conseguir usar [[Aurora Veil]]: sem neve, o golpe falha.",
        "Já no primeiro turno use [[Aurora Veil]]. Por vários turnos (8 com [[Light Clay]]) todo o seu time sofre bem menos dano de golpes físicos e especiais.",
        "Use [[Encore]] quando o adversário usar um golpe de status ou de preparação: ele fica preso repetindo esse golpe e você ganha tempo.",
        "Se precisar atacar, [[Freeze-Dry]] é um golpe de Gelo que também é forte contra Pokémon de Água. [[Moonblast]] é de Fada e funciona bem contra Dragão, Lutador e Sombrio."
      ],
      "cuidado": "Ele é muito frágil e a barreira só dura alguns turnos. Depois de colocar o Aurora Veil, troque por um atacante forte do seu time para aproveitar a proteção. Fogo, Aço, Veneno e Pedra são os tipos que mais o machucam."
    }
  },
  "dodrio": {
    "Swords Dance": {
      "posicao": "**Guarde para o meio ou o fim da luta**, como atacante de limpeza: entre quando for seguro, se fortaleça e derrube o que restar do time inimigo.",
      "passos": [
        "Entre quando o adversário não conseguir te machucar muito e use [[Swords Dance]]: o Ataque sobe muito. Ele já é muito rápido, então depois disso costuma atacar antes da maioria.",
        "Ataque com [[Brave Bird]] (Voador, muito forte, mas ele perde uma parte da vida a cada uso) ou com [[Acrobatics]] (também Voador, mas só fica forte se ele não estiver segurando um item).",
        "No terceiro espaço, [[Low Kick]] machuca mais Pokémon pesados, e [[Knock Off]] tira o item do adversário, além de causar dano.",
        "[[Quick Attack]] acerta antes dos outros: use para acabar com um Pokémon que está quase caindo. [[Trailblaze]] é um golpe de Planta que sobe a Velocidade dele.",
        "O item [[Heavy-Duty Boots]] protege dele das pedras (Stealth Rock) que machucam bastante os Pokémon voadores."
      ],
      "cuidado": "Ele bate forte, mas aguenta pouco. Golpes de Elétrico, Gelo e Pedra o derrubam rápido, então só entre quando tiver certeza de que não vai levar um desses."
    }
  }
};
