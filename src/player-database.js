// VORTEX FC - Player Database
// Season: 2026-2027

export const VORTEX_DATABASE = {
  season: '2026/2027',
  ratingSystem: 'V-RATING',

  ratingClasses: [
    { min: 60, max: 69.9, name: 'PROSPECT' },
    { min: 70, max: 79.9, name: 'PRO' },
    { min: 80, max: 89.9, name: 'ELITE' },
    { min: 90, max: 94.9, name: 'WORLD CLASS' },
    { min: 95, max: 97.9, name: 'LEGENDARY' },
    { min: 98, max: 99.9, name: 'EXCEPTIONAL' },
    { min: 100, max: 100, name: 'V ICON' }
  ],

  clubs: [
    {
      id: 'real-madrid',
      name: 'Real Madrid',
      country: 'Spain',
      league: 'LaLiga',
      coach: 'Jose Mourinho'
    },
    {
      id: 'barcelona',
      name: 'FC Barcelona',
      country: 'Spain',
      league: 'LaLiga'
    },
  ],

  players: [
    // GOALKEEPERS
    { id: 'courtois', name: 'Thibaut Courtois', club: 'real-madrid', position: 'GK', rating: null, topSpeedKmh: null },
    { id: 'lunin', name: 'Andriy Lunin', club: 'real-madrid', position: 'GK', rating: null, topSpeedKmh: null },

    // DEFENDERS
    { id: 'asencio', name: 'Raul Asencio', club: 'real-madrid', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'militao', name: 'Eder Militao', club: 'real-madrid', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'huijsen', name: 'Dean Huijsen', club: 'real-madrid', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'trent', name: 'Trent Alexander-Arnold', club: 'real-madrid', position: 'RB', rating: null, topSpeedKmh: null },
    { id: 'konate', name: 'Ibrahima Konate', club: 'real-madrid', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'cucurella', name: 'Marc Cucurella', club: 'real-madrid', position: 'LB', rating: null, topSpeedKmh: null },
    { id: 'carreras', name: 'Alvaro Carreras', club: 'real-madrid', position: 'LB', rating: null, topSpeedKmh: null },
    { id: 'rudiger', name: 'Antonio Rudiger', club: 'real-madrid', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'mendy', name: 'Ferland Mendy', club: 'real-madrid', position: 'LB', rating: null, topSpeedKmh: null },
    { id: 'dumfries', name: 'Denzel Dumfries', club: 'real-madrid', position: 'RB', rating: null, topSpeedKmh: null },

    // MIDFIELDERS
    { id: 'bellingham', name: 'Jude Bellingham', club: 'real-madrid', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'camavinga', name: 'Eduardo Camavinga', club: 'real-madrid', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'valverde', name: 'Federico Valverde', club: 'real-madrid', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'tchouameni', name: 'Aurelien Tchouameni', club: 'real-madrid', position: 'CDM', rating: null, topSpeedKmh: null },
    { id: 'arda-guler', name: 'Arda Guler', club: 'real-madrid', position: 'CAM', rating: null, topSpeedKmh: null },
    { id: 'bernardo-silva', name: 'Bernardo Silva', club: 'real-madrid', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'thiago', name: 'Thiago', club: 'real-madrid', position: 'CM', rating: null, topSpeedKmh: null },

    // FORWARDS
    { id: 'vinicius', name: 'Vinicius Junior', club: 'real-madrid', position: 'LW', rating: null, topSpeedKmh: null },
    { id: 'endrick', name: 'Endrick', club: 'real-madrid', position: 'ST', rating: null, topSpeedKmh: null },
    { id: 'mbappe', name: 'Kylian Mbappe', club: 'real-madrid', position: 'ST', rating: null, topSpeedKmh: null },
    { id: 'rodrygo', name: 'Rodrygo', club: 'real-madrid', position: 'RW', rating: null, topSpeedKmh: null },
    { id: 'carlos-espi', name: 'Carlos Espi', club: 'real-madrid', position: 'ST', rating: null, topSpeedKmh: null },
    { id: 'brahim', name: 'Brahim Diaz', club: 'real-madrid', position: 'RW', rating: null, topSpeedKmh: null },
    { id: 'diomande', name: 'Yan Diomande', club: 'real-madrid', position: 'RW', rating: null, topSpeedKmh: null },

    // FC BARCELONA - 2026/2027

    // GOALKEEPERS
    { id: 'barca-joan-garcia', name: 'Joan Garcia', club: 'barcelona', position: 'GK', rating: null, topSpeedKmh: null },
    { id: 'barca-szczesny', name: 'Wojciech Szczesny', club: 'barcelona', position: 'GK', rating: null, topSpeedKmh: null },
    { id: 'barca-livakovic', name: 'Dominik Livakovic', club: 'barcelona', position: 'GK', rating: null, topSpeedKmh: null },

    // DEFENDERS
    { id: 'barca-cancelo', name: 'Joao Cancelo', club: 'barcelona', position: 'RB', rating: null, topSpeedKmh: null },
    { id: 'barca-balde', name: 'Alejandro Balde', club: 'barcelona', position: 'LB', rating: null, topSpeedKmh: null },
    { id: 'barca-cubarsi', name: 'Pau Cubarsi', club: 'barcelona', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'barca-espart', name: 'Xavi Espart', club: 'barcelona', position: 'RB', rating: null, topSpeedKmh: null },
    { id: 'barca-christensen', name: 'Andreas Christensen', club: 'barcelona', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'barca-gerard-martin', name: 'Gerard Martin', club: 'barcelona', position: 'LB', rating: null, topSpeedKmh: null },
    { id: 'barca-kounde', name: 'Jules Kounde', club: 'barcelona', position: 'CB', rating: null, topSpeedKmh: null },
    { id: 'barca-eric-garcia', name: 'Eric Garcia', club: 'barcelona', position: 'CB', rating: null, topSpeedKmh: null },

    // MIDFIELDERS
    { id: 'barca-farinas', name: 'Brian Farinas', club: 'barcelona', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'barca-gavi', name: 'Gavi', club: 'barcelona', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'barca-fermin', name: 'Fermin Lopez', club: 'barcelona', position: 'CAM', rating: null, topSpeedKmh: null },
    { id: 'barca-pedri', name: 'Pedri', club: 'barcelona', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'barca-rodri', name: 'Rodri', club: 'barcelona', position: 'CDM', rating: null, topSpeedKmh: null },
    { id: 'barca-olmo', name: 'Dani Olmo', club: 'barcelona', position: 'CAM', rating: null, topSpeedKmh: null },
    { id: 'barca-de-jong', name: 'Frenkie de Jong', club: 'barcelona', position: 'CM', rating: null, topSpeedKmh: null },
    { id: 'barca-bernal', name: 'Marc Bernal', club: 'barcelona', position: 'CDM', rating: null, topSpeedKmh: null },

    // FORWARDS
    { id: 'barca-gabriel-jesus', name: 'Gabriel Jesus', club: 'barcelona', position: 'ST', rating: null, topSpeedKmh: null },
    { id: 'barca-yamal', name: 'Lamine Yamal', club: 'barcelona', position: 'RW', rating: null, topSpeedKmh: null },
    { id: 'barca-raphinha', name: 'Raphinha', club: 'barcelona', position: 'LW', rating: null, topSpeedKmh: null },
    { id: 'barca-adeyemi', name: 'Karim Adeyemi', club: 'barcelona', position: 'LW', rating: null, topSpeedKmh: null },
    { id: 'barca-gordon', name: 'Anthony Gordon', club: 'barcelona', position: 'LW', rating: null, topSpeedKmh: null },
    { id: 'barca-roony', name: 'Roony Bardghji', club: 'barcelona', position: 'RW', rating: null, topSpeedKmh: null },
    { id: 'barca-bisiwu', name: 'Jesse Bisiwu', club: 'barcelona', position: 'RW', rating: null, topSpeedKmh: null },
    { id: 'barca-abdelkarim', name: 'Hamza Abdelkarim', club: 'barcelona', position: 'ST', rating: null, topSpeedKmh: null },
  ]
};

export function getRatingClass(rating) {
  return VORTEX_DATABASE.ratingClasses.find(
    item => rating >= item.min && rating <= item.max
  )?.name ?? 'UNRATED';
}
