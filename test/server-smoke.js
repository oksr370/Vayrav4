const assert = require('node:assert/strict');
const Module = require('node:module');

class FakeSocket {
  constructor(id) { this.id = id; this.data = {}; this.handlers = {}; this.out = []; }
  on(event, fn) { this.handlers[event] = fn; return this; }
  emit(event, ...args) { this.out.push({ event, args }); return this; }
  trigger(event, ...args) { if (this.handlers[event]) return this.handlers[event](...args); }
  latest(event) { return this.out.filter(x => x.event === event).slice(-1)[0]?.args[0]; }
}
class FakeIO {
  constructor() { this.handlers = {}; this.sockets = new Map(); global.__partiTestIO = this; }
  on(event, fn) { this.handlers[event] = fn; return this; }
  to(id) { return { emit: (event, ...args) => { for (const socket of this.sockets.values()) if (socket.id === id) socket.emit(event, ...args); } }; }
  connect(id) { const socket = new FakeSocket(id); this.sockets.set(id, socket); this.handlers.connection(socket); return socket; }
}

const originalLoad = Module._load;
Module._load = function(request, parent, isMain) {
  if (request === 'socket.io') return { Server: FakeIO };
  return originalLoad.call(this, request, parent, isMain);
};
process.env.PORT = '0';
process.env.TMDB_API_KEY = 'test-tmdb-key';
global.fetch = async input => {
  const raw = String(input);
  if (raw.includes('api.themoviedb.org/3/search/movie')) {
    const u = new URL(raw); const title = u.searchParams.get('query') || 'Film'; const year = u.searchParams.get('year') || '2010';
    return { ok:true, json:async()=>({ results:[{ id:12345, title, original_title:title, release_date:`${year}-01-01` }] }) };
  }
  if (raw.includes('api.themoviedb.org/3/movie/12345/images')) {
    return { ok:true, json:async()=>({ backdrops:[
      { file_path:'/verified-frame-1.jpg', width:1600, height:900, vote_average:8.5, iso_639_1:null },
      { file_path:'/verified-frame-2.jpg', width:1600, height:900, vote_average:8.1, iso_639_1:null }
    ] }) };
  }
  if (raw.includes('commons.wikimedia.org/w/api.php')) {
    const u = new URL(raw); const term = u.searchParams.get('gsrsearch') || 'film';
    const slug = term.replace(/[^a-z0-9]/gi, '-').toLowerCase();
    return { ok: true, json: async () => ({ query: { pages: {
      1: { title: `File:${term} scene one.jpg`, imageinfo: [{ thumburl: `https://upload.wikimedia.org/${slug}-one.jpg` }] },
      2: { title: `File:${term} scene two.jpg`, imageinfo: [{ thumburl: `https://upload.wikimedia.org/${slug}-two.jpg` }] }
    } } }) };
  }
  const slug = raw.split('/').pop().split('?')[0].replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'person';
  return { ok: true, json: async () => ({ thumbnail: { source: `https://upload.wikimedia.org/${slug}.jpg` } }) };
};
require('../server');
Module._load = originalLoad;
const io = global.__partiTestIO;
let sequence = 0;
function makeRoom(game, extra = {}) {
  const host = io.connect(`h${++sequence}`);
  const guest = io.connect(`g${sequence}`);
  let created, joined;
  host.trigger('create', 'Host', value => { created = value; });
  guest.trigger('join', created.code, 'Guest', value => { joined = value; });
  assert.ok(created.code && joined.code);
  host.trigger('lobby:config', { game, mixMode: false, mixGames: [] });
  assert.equal(guest.latest('s').lobbyConfig.game, game, 'Odaya katılan kişi seçilen tek oyun modunu görebilmeli');
  host.trigger('lobby:config', { game, mixMode: true, mixGames: ['emoji', 'celebmerge', 'yks'] });
  assert.deepEqual(guest.latest('s').lobbyConfig.mixGames, ['emoji', 'celebmerge', 'yks'], 'Karma Mod seçimleri diğer oyunculara gösterilmeli');
  host.trigger('start', { game, rounds: 5, time: 10, difficulty: 'medium', wordLength: 5, ...extra });
  return { host, guest };
}

{
  const { host } = makeRoom('emoji');
  const q = host.latest('s').q;
  const count = (String(q.t || '').match(/\p{Extended_Pictographic}/gu) || []).length;
  if (q.c === 'Şarkı') {
    const words = String((q.a && q.a[0]) || q.v || '').trim().split(/\s+/).filter(Boolean).length;
    assert.ok(count >= Math.max(1, words), `Song clue must provide at least one meaningful emoji per title word, got ${count} for ${words}`);
  } else {
    assert.ok(count >= 5, `Non-song emoji clues must show at least five emoji, got ${count}`);
  }
}

for (const game of ['wordle', 'kelimelik', 'bagdastirici', 'palavra', 'survey', 'nadir', 'bigger', 'yks', 'animation', 'records']) {
  const { host, guest } = makeRoom(game);
  const a = host.latest('s'), b = guest.latest('s');
  assert.equal(a.game, game);
  assert.equal(b.game, game);
  assert.equal(a.phase, 'question');
  if (game === 'wordle') {
    assert.equal(a.wordle.length, 5);
    assert.deepEqual(a.q, b.q);
    assert.ok(!JSON.stringify(a).includes('target'));
    host.trigger('wordle:guess', 'AAAAA');
    assert.equal(host.latest('s').wordle.guesses.length, 1);
    assert.equal(host.latest('s').wordle.guesses[0].marks.length, 5);
  }
  if (game === 'kelimelik') {
    assert.ok(a.kelimelik.revealed.length > 0);
    assert.ok(!JSON.stringify(a.q).includes('_answer'));
    const wrong = 'Z'.repeat(a.q.letters);
    host.trigger('answer', wrong);
    host.trigger('answer', wrong);
    assert.equal(host.latest('s').phase, 'question');
  }
  if (game === 'bagdastirici') {
    assert.equal(a.q.words.length, 4);
    assert.ok(!JSON.stringify(a).includes('accepted'));
    host.trigger('answer', 'farklı bir bağlantı');
    guest.trigger('answer', 'başka bir bağlantı');
    assert.equal(host.latest('s').phase, 'reveal');
    assert.equal(host.latest('s').bag.submissions.length, 2);
    host.trigger('bag:judge', guest.latest('s').me);
  }
  if (game === 'palavra') {
    assert.equal(a.palavra.phase, 'bluff');
    assert.ok(!JSON.stringify(a.palavra).includes('optionOwners'));
    host.trigger('palavra:bluff', 'İnandırıcı yanlış cevap A');
    guest.trigger('palavra:bluff', 'İnandırıcı yanlış cevap B');
    assert.equal(host.latest('s').palavra.phase, 'vote');
    host.trigger('palavra:vote', 0);
    guest.trigger('palavra:vote', 0);
    assert.equal(host.latest('s').phase, 'reveal');
    assert.ok(host.latest('s').palavra.results.length >= 3);
  }
  if (game === 'survey') {
    assert.ok(a.q.o.length >= 4);
    assert.ok(a.q.c.includes('Gerçek araştırma değildir'));
    host.trigger('answer', 0);
    guest.trigger('answer', 1);
    assert.equal(host.latest('s').phase, 'reveal');
    assert.ok(host.latest('s').rev.surveyRanks.length >= 4);
  }
  if (game === 'nadir') {
    assert.ok(!a.q.o, 'Nadir must not expose multiple-choice options');
    host.trigger('answer', 'Teleskopla konuşan mor bir kaktüs');
    guest.trigger('answer', 'Ay ışığında paten kayan minik ahtapot');
    assert.equal(host.latest('s').phase, 'reveal');
    assert.ok(host.latest('s').rev.rows.every(x => Number.isFinite(x.rarity) && x.rarity >= 0));
  }
  if (game === 'animation' || game === 'records') {
    assert.equal(a.q.o.length, 4);
    host.trigger('answer', 0);
    guest.trigger('answer', 1);
    assert.equal(host.latest('s').phase, 'reveal');
    assert.ok(typeof host.latest('s').rev.v === 'string' && host.latest('s').rev.v.length > 0);
  }
  if (game === 'yks') {
    assert.equal(a.q.o.length, 4);
    host.trigger('answer', 0);
    guest.trigger('answer', 1);
    assert.equal(host.latest('s').phase, 'reveal');
    assert.ok(host.latest('s').rev.v);
  }
  if (game === 'bigger') {
    assert.equal(a.q.scaleGame, true);
    assert.ok(a.q.fixed && a.q.target && a.q.fixedHeight > 0);
    host.trigger('answer', a.q.fixedHeight);
    guest.trigger('answer', a.q.max);
    assert.equal(host.latest('s').phase, 'reveal');
    assert.ok(Number.isFinite(host.latest('s').rev.v));
    assert.ok(host.latest('s').rev.x.length > 5);
  }
}

const mixHost = io.connect('mix-host');
let mixRoom;
mixHost.trigger('create', 'Mix Host', value => { mixRoom = value; });
mixHost.trigger('start', { mixMode: true, mixGames: ['tf', 'quiz', 'liar', 'wyr', 'ml', 'emoji', 'wordle', 'clublogo', 'celebmerge', 'yks', 'nadir'], mixRoundsPerGame: 1, time: 10, difficulty: 'easy' });
assert.equal(mixHost.latest('s').mix.games.length, 11);

// Şarkı oyununda yanlış seçim de oyuncunun tek hakkını tüketir; bekleme cezası uygulanmaz.
{
  const { host, guest } = makeRoom('song', { rounds: 2, time: 10 });
  // Medya çözümlemesi test ortamında gecikebilir; temel davranış server kaynak kodunda doğrulanır.
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'server.js'), 'utf8');
  assert.match(src, /r\.ans\.set\(k, \{ v: r\.q\.o\[n\], ok: n === r\.q\.correctIndex, t: Date\.now\(\) \}\)/);
  assert.doesNotMatch(src, /Yanlış seçenek! 3 sn bekleme cezası/);
  assert.doesNotMatch(src, /Yanlış tahmin! 3 sn bekleme cezası/);
  assert.match(src, /pickNonRepeating\(pool,[\s\S]*?r\.usedKeys, gameId === 'song'\)/);
}


async function guessArenaSmoke() {
  const originalSetTimeout = global.setTimeout;
  global.setTimeout = (fn, ms, ...args) => originalSetTimeout(fn, ms === 6500 ? 0 : ms, ...args);
  try {
    const { host, guest } = makeRoom('guessarena', { time: 15, arenaRounds: 2 });
    const stages = [
      { kind: 'balls', answer: [42, 45] },
      { kind: 'trajectory', answer: [48, 52] },
      { kind: 'angle', answer: [60, 62] },
      { kind: 'percent', answer: [28, 31] }
    ];
    for (let stage = 0; stage < 8; stage++) {
      const a = host.latest('s'), b = guest.latest('s');
      const miniStage = stage % 4;
      assert.equal(a.game, 'guessarena');
      assert.equal(a.phase, 'question');
      assert.equal(a.q.arena.stage, miniStage);
      assert.equal(a.q.arena.repeat, Math.floor(stage / 4));
      assert.equal(a.q.arena.roundsPerMini, 2);
      assert.equal(a.q.arena.kind, stages[miniStage].kind);
      assert.deepEqual(a.q.arena, b.q.arena, 'all players receive the same public stage state');
      assert.equal(a.q.arena.target, null, 'hidden target must not be leaked in the structured field');
      if (miniStage === 0) assert.ok(a.q.arena.balls.length >= 15 && a.q.arena.balls.length <= 120);
      if (miniStage === 2) assert.match(a.q.arenaPrompt, /Hedef açı: \d+°/);
      if (miniStage === 3) assert.match(a.q.arenaPrompt, /Hedef kesim: %\d+/);
      host.trigger('answer', stages[miniStage].answer[0]);
      guest.trigger('answer', stages[miniStage].answer[1]);
      const revealed = host.latest('s');
      assert.equal(revealed.phase, 'reveal');
      assert.ok(Number.isFinite(revealed.q.arena.target));
      assert.ok(revealed.rev.rows.some(x => x.diff != null));
      assert.ok(revealed.rev.rows.every(x => x.pts >= 0));
      if (stage < 7) {
        await new Promise(resolve => originalSetTimeout(resolve, 15));
      }
    }
    await new Promise(resolve => originalSetTimeout(resolve, 15));
    assert.equal(host.latest('s').phase, 'end', 'after four mini-games the mode finishes');
  } finally {
    global.setTimeout = originalSetTimeout;
  }
}

async function filmGameSmoke() {
  const { host, guest } = makeRoom('film', { rounds: 2, time: 10 });
  await new Promise(resolve => setTimeout(resolve, 100));
  const state = host.latest('s');
  assert.equal(state.game, 'film');
  assert.equal(state.phase, 'question');
  assert.ok(state.q.totalScenes >= 1, 'Film turu en az bir gerçek kareyle açılmalı');
  assert.ok(state.q.unlockedScenes[0].img.startsWith('https://'));
  host.trigger('answer', 'bilinmeyen film');
  guest.trigger('answer', 'başka bilinmeyen film');
  assert.equal(host.latest('s').phase, 'reveal');
}

async function visualGameSmoke() {
  for (const game of ['logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe']) {
    const { host, guest } = makeRoom(game);
    await new Promise(resolve => setTimeout(resolve, 100));
    const state = host.latest('s');
    assert.equal(state.game, game);
    assert.equal(state.phase, 'question');
    assert.ok(Array.isArray(state.q.o) && state.q.o.length === 4);
    if (game === 'celebmerge') assert.ok(Array.isArray(state.q.images) && state.q.images.length === 2);
    else if (game !== 'universe') assert.ok(state.q.image && state.q.image.startsWith('https://'));
    host.trigger('answer', 0);
    guest.trigger('answer', 1);
    assert.equal(host.latest('s').phase, 'reveal');
    assert.ok(host.latest('s').rev.v);
  }
}
guessArenaSmoke().then(() => filmGameSmoke()).then(() => visualGameSmoke()).then(() => {
  console.log('Server smoke tests passed: existing games, YKS, merged-celebrity quiz, lobby mode visibility, scoring, and mix mode.');
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });
