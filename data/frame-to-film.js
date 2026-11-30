'use strict';

// Kareden Filmi Bil: bağımsız film kataloğu. Görseller media.resolveFilm üzerinden
// TMDB + Wikimedia Commons + Openverse kaynaklarından aranır; TMDB anahtarı zorunlu değildir.
const media = require('./media');

const catalog = [
  { id:'ftf-001', title:'Inception', year:2010, region:'hollywood', categories:['Bilim Kurgu','Aksiyon'], d:'medium', pop:'high' },
  { id:'ftf-002', title:'The Dark Knight', year:2008, region:'hollywood', categories:['Aksiyon','Suç ve Polisiye'], d:'easy', pop:'high' },
  { id:'ftf-003', title:'Interstellar', year:2014, region:'hollywood', categories:['Bilim Kurgu','Dram'], d:'easy', pop:'high' },
  { id:'ftf-004', title:'The Matrix', year:1999, region:'hollywood', categories:['Bilim Kurgu','Aksiyon'], d:'medium', pop:'high' },
  { id:'ftf-005', title:'Titanic', year:1997, region:'hollywood', categories:['Dram','Romantik'], d:'easy', pop:'high' },
  { id:'ftf-006', title:'Jurassic Park', year:1993, region:'hollywood', categories:['Macera','Bilim Kurgu'], d:'easy', pop:'high' },
  { id:'ftf-007', title:'The Lord of the Rings: The Fellowship of the Ring', year:2001, region:'hollywood', categories:['Fantastik','Macera'], d:'medium', pop:'high' },
  { id:'ftf-008', title:'Pulp Fiction', year:1994, region:'hollywood', categories:['Suç ve Polisiye','Dram'], d:'hard', pop:'high' },
  { id:'ftf-009', title:'Gladiator', year:2000, region:'hollywood', categories:['Aksiyon','Dram'], d:'medium', pop:'high' },
  { id:'ftf-010', title:'The Shawshank Redemption', year:1994, region:'hollywood', categories:['Dram'], d:'hard', pop:'high' },
  { id:'ftf-011', title:'Parasite', year:2019, region:'hollywood', categories:['Gerilim','Dram'], d:'hard', pop:'high' },
  { id:'ftf-012', title:'Whiplash', year:2014, region:'hollywood', categories:['Dram','Müzik'], d:'hard', pop:'medium' },
  { id:'ftf-013', title:'The Grand Budapest Hotel', year:2014, region:'hollywood', categories:['Komedi','Macera'], d:'hard', pop:'medium' },
  { id:'ftf-014', title:'Mad Max: Fury Road', year:2015, region:'hollywood', categories:['Aksiyon','Macera'], d:'medium', pop:'high' },
  { id:'ftf-015', title:'Avatar', year:2009, region:'hollywood', categories:['Bilim Kurgu','Macera'], d:'easy', pop:'high' },
  { id:'ftf-016', title:'The Truman Show', year:1998, region:'hollywood', categories:['Dram','Komedi'], d:'medium', pop:'high' },
  { id:'ftf-017', title:'Spirited Away', year:2001, region:'hollywood', categories:['Animasyon','Fantastik'], d:'hard', pop:'high' },
  { id:'ftf-018', title:'Coco', year:2017, region:'hollywood', categories:['Animasyon','Dram'], d:'medium', pop:'high' },
  { id:'ftf-019', title:'The Godfather', year:1972, region:'hollywood', categories:['Suç ve Polisiye','Dram'], d:'hard', pop:'high' },
  { id:'ftf-020', title:'Joker', year:2019, region:'hollywood', categories:['Suç ve Polisiye','Dram'], d:'medium', pop:'high' },
  { id:'ftf-021', title:'Ayla', year:2017, region:'tr', categories:['Türk Sineması','Dram'], d:'easy', pop:'high' },
  { id:'ftf-022', title:'Aile Arasında', year:2017, region:'tr', categories:['Türk Sineması','Komedi'], d:'easy', pop:'high' },
  { id:'ftf-023', title:'Babam ve Oğlum', year:2005, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-024', title:'G.O.R.A.', en:'Gora', year:2004, region:'tr', categories:['Türk Sineması','Komedi','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-025', title:'Kış Uykusu', year:2014, region:'tr', categories:['Türk Sineması','Dram'], d:'hard', pop:'medium' },
  { id:'ftf-026', title:'Miracle in Cell No. 7', year:2019, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-027', title:'Vizontele', year:2001, region:'tr', categories:['Türk Sineması','Komedi'], d:'medium', pop:'high' },
  { id:'ftf-028', title:'Ölümlü Dünya', year:2018, region:'tr', categories:['Türk Sineması','Komedi','Aksiyon'], d:'hard', pop:'medium' },
  { id:'ftf-029', title:'The Prestige', year:2006, region:'hollywood', categories:['Dram','Gerilim'], d:'hard', pop:'high' },
  { id:'ftf-030', title:'Dune', year:2021, region:'hollywood', categories:['Bilim Kurgu','Macera'], d:'medium', pop:'high' },
  { id:'ftf-031', title:'Oppenheimer', year:2023, region:'hollywood', categories:['Dram','Tarih'], d:'medium', pop:'high' },
  { id:'ftf-032', title:'Barbie', year:2023, region:'hollywood', categories:['Komedi','Fantastik'], d:'easy', pop:'high' },
  { id:'ftf-033', title:'Spider-Man: No Way Home', year:2021, region:'hollywood', categories:['Aksiyon','Fantastik'], d:'easy', pop:'high' },
  { id:'ftf-034', title:'Avengers: Endgame', year:2019, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'easy', pop:'high' },
  { id:'ftf-035', title:'Guardians of the Galaxy', year:2014, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-036', title:'Inside Out', year:2015, region:'hollywood', categories:['Animasyon','Komedi'], d:'easy', pop:'high' },
  { id:'ftf-037', title:'Up', year:2009, region:'hollywood', categories:['Animasyon','Macera'], d:'easy', pop:'high' },
  { id:'ftf-038', title:'Finding Nemo', year:2003, region:'hollywood', categories:['Animasyon','Macera'], d:'easy', pop:'high' },
  { id:'ftf-039', title:'Shrek', year:2001, region:'hollywood', categories:['Animasyon','Komedi'], d:'easy', pop:'high' },
  { id:'ftf-040', title:'The Lion King', year:1994, region:'hollywood', categories:['Animasyon','Dram'], d:'easy', pop:'high' },
  { id:'ftf-041', title:'Harry Potter and the Philosopher’s Stone', year:2001, region:'hollywood', categories:['Fantastik','Macera'], d:'easy', pop:'high' },
  { id:'ftf-042', title:'Harry Potter and the Prisoner of Azkaban', year:2004, region:'hollywood', categories:['Fantastik','Macera'], d:'medium', pop:'high' },
  { id:'ftf-043', title:'The Avengers', year:2012, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'easy', pop:'high' },
  { id:'ftf-044', title:'Black Panther', year:2018, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-045', title:'The Batman', year:2022, region:'hollywood', categories:['Aksiyon','Suç ve Polisiye'], d:'medium', pop:'high' },
  { id:'ftf-046', title:'The Wolf of Wall Street', year:2013, region:'hollywood', categories:['Dram','Komedi'], d:'hard', pop:'high' },
  { id:'ftf-047', title:'La La Land', year:2016, region:'hollywood', categories:['Romantik','Müzik'], d:'medium', pop:'high' },
  { id:'ftf-048', title:'The Conjuring', year:2013, region:'hollywood', categories:['Korku','Gerilim'], d:'medium', pop:'high' },
  { id:'ftf-049', title:'Django Unchained', year:2012, region:'hollywood', categories:['Dram','Aksiyon'], d:'hard', pop:'high' },
  { id:'ftf-050', title:'A.R.O.G.', year:2008, region:'tr', categories:['Türk Sineması','Komedi','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-051', title:'Kelebeğin Rüyası', year:2013, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-052', title:'Organize İşler', year:2005, region:'tr', categories:['Türk Sineması','Komedi'], d:'medium', pop:'high' },
  { id:'ftf-053', title:'Mucize', year:2015, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-054', title:'7. Koğuştaki Mucize', year:2019, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' }
  ,
  {id:'ftf-055',title:'Spider-Man: Across the Spider-Verse',year:2023,region:'hollywood',categories:['Animasyon','Aksiyon'],d:'medium',pop:'high'},
  {id:'ftf-056',title:'Finding Nemo',year:2003,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-057',title:'Ratatouille',year:2007,region:'hollywood',categories:['Animasyon','Komedi'],d:'easy',pop:'high'},
  {id:'ftf-058',title:'WALL-E',year:2008,region:'hollywood',categories:['Animasyon','Bilim Kurgu'],d:'medium',pop:'high'},
  {id:'ftf-059',title:'Up',year:2009,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-060',title:'How to Train Your Dragon',year:2010,region:'hollywood',categories:['Animasyon','Fantastik'],d:'easy',pop:'high'},
  {id:'ftf-061',title:'The Incredibles',year:2004,region:'hollywood',categories:['Animasyon','Aksiyon'],d:'easy',pop:'high'},
  {id:'ftf-062',title:'Monsters, Inc.',year:2001,region:'hollywood',categories:['Animasyon','Komedi'],d:'easy',pop:'high'},
  {id:'ftf-063',title:'Toy Story 3',year:2010,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-064',title:'Soul',year:2020,region:'hollywood',categories:['Animasyon','Dram'],d:'medium',pop:'high'},
  {id:'ftf-065',title:'Turning Red',year:2022,region:'hollywood',categories:['Animasyon','Komedi'],d:'medium',pop:'medium'},
  {id:'ftf-066',title:'The Super Mario Bros. Movie',year:2023,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-067',title:'Frozen',year:2013,region:'hollywood',categories:['Animasyon','Müzik'],d:'easy',pop:'high'},
  {id:'ftf-068',title:'Moana',year:2016,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-069',title:'Kung Fu Panda 4',year:2024,region:'hollywood',categories:['Animasyon','Aksiyon'],d:'medium',pop:'medium'},
  {id:'ftf-070',title:'Spider-Man: Far From Home',year:2019,region:'hollywood',categories:['Aksiyon','Suç ve Polisiye'],d:'medium',pop:'high'},
  {id:'ftf-071',title:'Doctor Strange in the Multiverse of Madness',year:2022,region:'hollywood',categories:['Aksiyon','Fantastik'],d:'medium',pop:'high'},
  {id:'ftf-072',title:'Guardians of the Galaxy Vol. 3',year:2023,region:'hollywood',categories:['Aksiyon','Bilim Kurgu'],d:'medium',pop:'high'},
  {id:'ftf-073',title:'Deadpool & Wolverine',year:2024,region:'hollywood',categories:['Aksiyon','Komedi'],d:'medium',pop:'high'},
  {id:'ftf-074',title:'Black Panther: Wakanda Forever',year:2022,region:'hollywood',categories:['Aksiyon','Fantastik'],d:'medium',pop:'high'},
  {id:'ftf-075',title:'Dune: Part Two',year:2024,region:'hollywood',categories:['Bilim Kurgu','Macera'],d:'medium',pop:'high'},
  {id:'ftf-076',title:'The Flash',year:2023,region:'hollywood',categories:['Aksiyon','Suç ve Polisiye'],d:'medium',pop:'high'},
  {id:'ftf-077',title:'Everything Everywhere All at Once',year:2022,region:'hollywood',categories:['Bilim Kurgu','Komedi'],d:'hard',pop:'high'},
  {id:'ftf-078',title:'Knives Out',year:2019,region:'hollywood',categories:['Gizem','Suç ve Polisiye'],d:'medium',pop:'high'},
  {id:'ftf-079',title:'The Menu',year:2022,region:'hollywood',categories:['Gerilim','Komedi'],d:'hard',pop:'medium'},
  {id:'ftf-080',title:'A Man Called Otto',year:2022,region:'hollywood',categories:['Dram','Komedi'],d:'medium',pop:'medium'},
  {id:'ftf-081',title:'Düğün Dernek',year:2013,region:'tr',categories:['Türk Sineması','Komedi'],d:'easy',pop:'high'},
  {id:'ftf-082',title:'Kardeşim Benim',year:2016,region:'tr',categories:['Türk Sineması','Komedi'],d:'medium',pop:'medium'},
  {id:'ftf-083',title:'Ahlat Ağacı',year:2018,region:'tr',categories:['Türk Sineması','Dram'],d:'hard',pop:'medium'},
  {id:'ftf-084',title:'Bergen',year:2022,region:'tr',categories:['Türk Sineması','Dram'],d:'medium',pop:'high'},
  {id:'ftf-085',title:'Ölümlü Dünya 2',year:2023,region:'tr',categories:['Türk Sineması','Komedi','Aksiyon'],d:'medium',pop:'high'}
];

function fold(s) {
  return String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

async function resolve(item, limit = 5) {
  try {
    const frames = await media.resolveFilm(item, limit);
    const unique = [...new Set(Array.isArray(frames) ? frames : [])].filter(url => /^https:\/\//i.test(url));
    if (!unique.length) return { ok: false, reason: 'TMDB, Wikimedia Commons ve Openverse kaynaklarında uygun film karesi bulunamadı.' };
    return { ok: true, title: item.title, year: item.year, frames: unique.slice(0, Math.max(1, Math.min(5, limit))) };
  } catch (error) {
    return { ok: false, reason: String(error && error.message || 'Film görselleri alınamadı').slice(0, 160) };
  }
}

module.exports = { catalog, resolve, fold };
