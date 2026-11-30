'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const extra = require('../data/extra-games');
const content = require('../data/v20-content');
const films = require('../data/frame-to-film');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const ui = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

for (const [name, list] of [['animation', extra.ANIMATION], ['records', extra.RECORDS]]) {
  assert.ok(list.length >= 10, `${name} içerik sayısı yetersiz`);
  assert.equal(new Set(list.map(x => x.id)).size, list.length, `${name} ID tekrar ediyor`);
  for (const q of list) {
    assert.ok(q.id && q.t && Array.isArray(q.o) && q.o.length === 4);
    assert.ok(Number.isInteger(q.v) && q.v >= 0 && q.v < q.o.length);
  }
}
for (const key of ['TF','CLOSEST','QUIZ','LIAR','EMOJI','WYR','ML','IMPOSTER']) assert.ok(content[key].length >= 2, `missing new content ${key}`);
assert.ok(Object.values(content.CODENAMES).every(x => x.length >= 8));
assert.ok(films.catalog.length >= 80, 'Film kataloğu genişletilmiş olmalı');
assert.equal(new Set(films.catalog.map(x => x.id)).size, films.catalog.length);
assert.ok(server.includes("'animation', 'records'"));
assert.ok(server.includes('bank.TF_BANK.push(...v20Content.TF)'));
assert.ok(server.includes("r.game === 'bigger' && r.q && r.q.scaleGame"));
assert.ok(server.includes("scoreRarityAnswers(submitted).sort"));
assert.ok(server.includes("r.game === 'nadir'"));
assert.ok(ui.includes("['animation'") && ui.includes("['records'"));
assert.ok(ui.includes("scaleGame") && ui.includes("updateScaleGuess"));
assert.ok(ui.includes("Nadirlik ${x.rarity}/100"));
assert.ok(ui.includes('function renderMergedFace'));
console.log('v20 redesign validation passed', {
  animationQuestions: extra.ANIMATION.length,
  newTriviaQuestions: Object.values(content).filter(Array.isArray).reduce((n,x)=>n+x.length,0),
  strangeRecords: extra.RECORDS.length,
  filmTitles: films.catalog.length
});
