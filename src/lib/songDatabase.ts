import { Song } from '../types/music';

/**
 * Built-in Song Knowledge Base optimized for live medleys and worship sets.
 * Includes distinctive key phrases, aliases, and lyrics triggers.
 */
export const DEFAULT_SONG_DATABASE: Song[] = [
  {
    id: 'me-ama-andre-valadao',
    title: 'Me Ama',
    artist: 'André Valadão',
    artistSlug: 'andre-valadao',
    slug: 'me-ama',
    aliases: ['How He Loves Us', 'Ele Me Ama', 'Me Ama Diante do Trono'],
    keyPhrases: [
      'ele me ama',
      'ele me ama ele me ama',
      'como ele nos ama',
      'o seu amor e tao grande',
      'somos a sua heranca',
      'ele se entregou por mim',
      'e se a graca e um oceano',
      'estamos nos afogando',
      'o ceu se une a terra num beijo apaixonado',
      'meu coracao dispara dentro do peito'
    ],
    fullLyrics: `Tem ciúmes de mim, o Seu amor é como um furacão
E eu me rendo ao som de sua grande misericórdia
Quando de repente eu não lembro mais de minhas dores
Pois Sua glória me envolve e eu percebo o quanto és lindo
E quão grande é a Tua afeição por mim
Me ama, Ele me ama, Ele me ama, Ele me ama
Somos a Sua herança e Ele é o nosso galardão
Fomos atraídos pela graça que nos alcançou
E se a graça é um oceano, estamos nos afogando`
  },
  {
    id: 'tu-es-aguas-purificadoras',
    title: 'Tu És / Águas Purificadoras',
    artist: 'Diante do Trono',
    artistSlug: 'diante-do-trono',
    slug: 'aguas-purificadoras',
    aliases: ['Tu És Mais', 'Águas Purificadoras', 'Fonte de Água Viva'],
    keyPhrases: [
      'tu es mais',
      'tu es mais do que tudo',
      'tu es mais que o ar que eu respiro',
      'aguas purificadoras',
      'aguas que saram',
      'aguas que limpam',
      'fonte de agua viva',
      'limpa meu coracao',
      'cura minhas feridas',
      'posto aos teus pes',
      'onde o rio corre'
    ],
    fullLyrics: `Tu és mais que o ar que eu respiro
Tu és mais que o chão onde eu piso
Tu és tudo o que eu mais preciso
Águas purificadoras que jorram do Teu trono
Águas que limpam, águas que saram
Águas que purificam o meu coração
Vem e lava a minha alma no Teu rio de amor`
  },
  {
    id: 'a-casa-e-sua-casa-worship',
    title: 'A Casa É Sua',
    artist: 'Casa Worship',
    artistSlug: 'casa-worship',
    slug: 'a-casa-e-sua',
    aliases: ['Esta Casa É Sua', 'Entra na Minha Casa'],
    keyPhrases: [
      'a casa e sua',
      'esta casa e sua casa',
      'entra na minha casa',
      'nos te damos lugar',
      'deixa a sua gloria entrar',
      'vem iluminar',
      'senta na sala',
      'fica a vontade',
      'essa casa e sua casa nos deixamos ela pra voce'
    ],
    fullLyrics: `Você é bem-vindo aqui, a casa é Sua, pode entrar
Fica à vontade, senta na sala, toma o Teu lugar
Esta casa é Sua casa, nós deixamos ela pra Você
Jesus, toma o Teu lugar, deixa a Sua glória entrar`
  },
  {
    id: 'lugar-secreto-gabriela-rocha',
    title: 'Lugar Secreto',
    artist: 'Gabriela Rocha',
    artistSlug: 'gabriela-rocha',
    slug: 'lugar-secreto',
    aliases: ['Tu És Tudo Que Eu Mais Quero', 'No Lugar Secreto'],
    keyPhrases: [
      'tu es tudo o que eu mais quero',
      'o meu folego tu es',
      'lugar secreto',
      'me leva pra sala do trono',
      'mostra a tua gloria',
      'tudo o que eu preciso esta em ti',
      'quero te ver face a face'
    ],
    fullLyrics: `Tu és tudo o que eu mais quero, o meu fôlego Tu és
Em Teus braços é o meu lugar, estou aqui
Guia-me no Teu secreto, leva-me além do véu
Quero contemplar a Tua glória, contemplar a Tua face`
  },
  {
    id: 'ousado-amor-isaias-saad',
    title: 'Ousado Amor',
    artist: 'Isaías Saad',
    artistSlug: 'isaias-saad',
    slug: 'ousado-amor',
    aliases: ['Reckless Love', 'Oh Impressionante Amor'],
    keyPhrases: [
      'ousado amor de deus',
      'impressionante infinito e ousado amor',
      'deixa as noventa e nove',
      'nao ha sombra que nao possa iluminar',
      'montanha que nao possa escalar',
      'mentira que nao possa derrubar',
      'amor que se entrega'
    ],
    fullLyrics: `Antes de eu falar, Tu cantavas sobre mim
Tu tens sido tão, tão bom pra mim
Antes de eu respirar, sopraste Tua vida em mim
Oh, impressionante, infinito e ousado amor de Deus
Oh, que deixa as noventa e nove só pra me encontrar`
  },
  {
    id: 'bondade-de-deus-isaias-saad',
    title: 'Bondade de Deus',
    artist: 'Isaías Saad',
    artistSlug: 'isaias-saad',
    slug: 'bondade-de-deus',
    aliases: ['Goodness of God', 'Eu Te Amo Deus'],
    keyPhrases: [
      'tua bondade me seguira',
      'eu te amo deus tua graca nunca falha',
      'todos os meus dias em tuas maos',
      'desde o amanhecer ate o por do sol',
      'eu cantarei da bondade de deus',
      'em toda a minha vida tu tens sido bom'
    ],
    fullLyrics: `Eu Te amo Deus, Tua graça nunca falha
Todos os meus dias em Tuas mãos
Desde o amanhecer até o pôr do sol
Eu cantarei da bondade de Deus
Tua bondade me seguirá, me seguirá Senhor`
  },
  {
    id: 'vitorioso-es-gabriel-guedes',
    title: 'Vitorioso És',
    artist: 'Gabriel Guedes',
    artistSlug: 'gabriel-guedes',
    slug: 'vitorioso-es',
    aliases: ['Quem É Esse Rei da Glória'],
    keyPhrases: [
      'quem e esse rei da gloria',
      'o senhor forte e poderoso',
      'vitorioso es vitorioso es',
      'as portas se abram',
      'o rei da gloria entrara',
      'venceu a morte e a cruz'
    ],
    fullLyrics: `Quem é esse Rei da glória? O Senhor forte e poderoso
Quem é esse Rei da glória? O Senhor invencível na batalha
Levantai, ó portas, as vossas cabeças
Para que entre o Rei da glória! Vitorioso és!`
  },
  {
    id: 'raridade-anderson-freire',
    title: 'Raridade',
    artist: 'Anderson Freire',
    artistSlug: 'anderson-freire',
    slug: 'raridade',
    aliases: ['Você É Um Espelho', 'Joia Rara'],
    keyPhrases: [
      'nao consigo ir alem do teu olhar',
      'voce e um espelho que reflete a imagem do senhor',
      'voce e uma joia rara',
      'o mapa do tesouro',
      'raridade',
      'o ouro puro de ofir'
    ],
    fullLyrics: `Não consigo ir além do Teu olhar, tudo o que eu consigo é olhar pra Ti
Você é um espelho que reflete a imagem do Senhor
Não chore se o mundo ainda não notou
Você é uma joia rara, um tesouro que Deus guardou`
  },
  {
    id: 'ninguem-explica-deus-preto-no-branco',
    title: 'Ninguém Explica Deus',
    artist: 'Preto no Branco',
    artistSlug: 'preto-no-branco',
    slug: 'ninguem-explica-deus',
    aliases: ['Nada É Igual Ao Seu Redor'],
    keyPhrases: [
      'ninguem explica deus',
      'nada e igual ao seu redor',
      'o universo se formou num eco da tua voz',
      'dono de toda ciencia',
      'e sabedoria',
      'ele e misterio e grandeza'
    ],
    fullLyrics: `Nada é igual ao Seu redor, tudo se faz no Seu olhar
O universo se formou no eco da Tua voz
Ninguém explica Deus, dono de toda ciência, sabedoria e poder`
  },
  {
    id: 'porque-ele-vive-harpa-crista',
    title: 'Porque Ele Vive',
    artist: 'Harpa Cristã',
    artistSlug: 'harpa-crista',
    slug: 'porque-ele-vive',
    aliases: ['Because He Lives', 'Deus Enviou'],
    keyPhrases: [
      'porque ele vive posso crer no amanha',
      'porque ele vive temor nao ha',
      'mas eu bem sei que o meu futuro',
      'esta nas maos do meu jesus que vivo esta',
      'deus enviou seu filho amado'
    ],
    fullLyrics: `Deus enviou Seu Filho amado para salvar, para perdoar
Na cruz morreu por meu pecado, mas ressurgiu e vivo com o Pai está
Porque Ele vive, posso crer no amanhã
Porque Ele vive, temor não há
Mas eu bem sei, eu sei que a minha vida está nas mãos do meu Jesus que vivo está`
  },
  {
    id: 'todavia-me-alegrarei-samuel-messias',
    title: 'Todavia Me Alegrarei',
    artist: 'Samuel Messias',
    artistSlug: 'samuel-messias',
    slug: 'todavia-me-alegrarei',
    aliases: ['O Choro Dura Uma Noite'],
    keyPhrases: [
      'eu nao preciso de um cenario de vitoria',
      'todavia me alegrarei',
      'o choro dura uma noite',
      'mas a alegria vem pela manha',
      'ainda que a figueira nao floresca',
      'o grande eu sou me guarda'
    ],
    fullLyrics: `Eu não preciso de um cenário de vitória pra Te adorar
Ainda que a figueira não floresça, ainda que não haja fruto na vide
Todavia eu me alegrarei no Deus da minha salvação
O choro pode durar uma noite, mas a alegria vem pela manhã`
  },
  {
    id: 'oceanos-ana-nobrega',
    title: 'Oceanos (Onde Meus Pés Podem Falhar)',
    artist: 'Ana Nóbrega',
    artistSlug: 'ana-nobrega',
    slug: 'oceanos',
    aliases: ['Oceans', 'Hillsong United', 'Tua Voz Me Chama'],
    keyPhrases: [
      'tua voz me chama sobre as aguas',
      'onde meus pes podem falhar',
      'e ali te encontro no misterio',
      'em mares bravios e profundos',
      'guia me pra que em tudo em ti confie',
      'sobre as aguas eu andarei'
    ],
    fullLyrics: `Tua voz me chama sobre as águas, no grande e desconhecido mar
Onde os meus pés podem falhar
E ali Te encontro no mistério, em meio ao mar confiarei
Ao Teu nome clamarei, e além das ondas olharei`
  },
  {
    id: 'santo-espirito-laura-souguellis',
    title: 'Santo Espírito',
    artist: 'Laura Souguellis',
    artistSlug: 'laura-souguellis',
    slug: 'santo-espirito',
    aliases: ['Holy Spirit You Are Welcome Here', 'És Bem-Vindo Aqui'],
    keyPhrases: [
      'santo espirito es bem vindo aqui',
      'vem inundar e encher esse lugar',
      'e a tua gloria que nos satisfaz',
      'tua presenca e o que mais quero',
      'nao ha nada igual'
    ],
    fullLyrics: `Não há nada igual, não há nada melhor
Que estar perto de Ti e provar Teu doce amor
Santo Espírito, és bem-vindo aqui
Vem inundar e encher esse lugar
É o Teu amor que nos traz a paz`
  },
  {
    id: 'caminho-no-deserto-soraya-moraes',
    title: 'Caminho No Deserto',
    artist: 'Soraya Moraes',
    artistSlug: 'soraya-moraes',
    slug: 'caminho-no-deserto',
    aliases: ['Way Maker', 'Fazedor de Milagre'],
    keyPhrases: [
      'caminho no deserto luz na escuridao',
      'fazedor de milagre',
      'cumpridor de promessa',
      'mesmo que eu nao veja estas trabalhando',
      'esse e quem tu es',
      'estas aqui operando entre nos'
    ],
    fullLyrics: `Estás aqui operando entre nós, Te adorarei, Te adorarei
Caminho no deserto, luz na escuridão, meu Deus esse é quem Tu és
Fazedor de milagre, cumpridor de promessa
Mesmo que eu não veja, estás trabalhando`
  },
  {
    id: 'em-teus-bracos-laura-souguellis',
    title: 'Em Teus Braços',
    artist: 'Laura Souguellis',
    artistSlug: 'laura-souguellis',
    slug: 'em-teus-bracos',
    aliases: ['Seguro Estou Nos Braços'],
    keyPhrases: [
      'seguro estou nos bracos daquele que nunca me deixou',
      'seu amor perfeito sempre esteve aqui',
      'em teus bracos e o meu descanso',
      'o pai me acolheu',
      'o seu amor me curou'
    ],
    fullLyrics: `Seguro estou nos braços Daquele que nunca me deixou
Seu amor perfeito sempre esteve aqui
Ele começou a boa obra e Ele vai terminar
Em Teus braços é o meu descanso`
  }
];
