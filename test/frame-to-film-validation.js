const assert = require('node:assert/strict');
const game = require('../data/frame-to-film');
assert(game.catalog.length >= 25, 'bağımsız film kataloğu yeterli olmalı');
assert.strictEqual(new Set(game.catalog.map(x => x.id)).size, game.catalog.length, 'film kimlikleri benzersiz olmalı');
for (const film of game.catalog) {
  assert(film.id && film.title && Number.isInteger(film.year), 'film kimliği, adı ve yılı zorunlu');
  assert(['easy','medium','hard'].includes(film.d), 'zorluk geçerli olmalı');
  assert(Array.isArray(film.categories) && film.categories.length, 'film kategorisi zorunlu');
}
assert.strictEqual(game.fold('ŞAŞKINlık!'), 'saskinlik');
(async () => {
  const originalFetch = global.fetch;
  global.fetch = async input => {
    const url = String(input);
    if (url.includes('commons.wikimedia.org')) {
      if (url.includes('Openverse')) return { ok:true, json:async()=>({ query:{ pages:{} } }) };
      return { ok:true, json:async()=>({ query:{ pages:{
        1:{ title:'File:Inception film still scene.jpg', imageinfo:[{ thumburl:'https://upload.wikimedia.org/inception-still.jpg', width:1600, height:900 }] },
        2:{ title:'File:Inception movie screenshot.jpg', imageinfo:[{ thumburl:'https://upload.wikimedia.org/inception-scene.jpg', width:1600, height:900 }] }
      } } }) };
    }
    if (url.includes('api.openverse.org')) return { ok:true, json:async()=>({ results:[{
      title:'Openverse Fixture movie scene', url:'https://images.example/openverse-fixture.jpg', width:1600, height:900,
      tags:[{name:'Openverse'},{name:'Fixture'}], source:'wikimedia'
    }] }) };
    throw new Error('Unexpected source: '+url);
  };
  try {
    const result = await game.resolve(game.catalog[0]);
    assert.equal(result.ok, true, 'TMDB anahtarı olmadan Commons yedeği kullanılmalı');
    assert.ok(result.frames.length >= 1);
    assert.ok(result.frames.every(x => /^https:\/\//.test(x)));

    const openverseResult = await game.resolve({ id:'openverse-fixture', title:'Openverse Fixture', year:2020 });
    assert.equal(openverseResult.ok, true, 'Wikimedia boş dönerse Openverse yedeği kullanılmalı');
    assert.ok(openverseResult.frames.includes('https://images.example/openverse-fixture.jpg'));
    console.log('frame-to-film-validation: multi-source fallback OK');
  } finally { global.fetch = originalFetch; }
})().catch(e => { console.error(e); process.exit(1); });
