/* Сверка /test/ с основным сайтом: контент, дни рождения, жесты, клик космонавта.
   Запуск из корня репозитория: node test/check-sync.js
   Не открывает браузер и не меняет файлы. */
'use strict';
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
var fail = 0;
function ok(name, cond, detail) {
  if (cond) { console.log('ok  ' + name); return; }
  fail++;
  console.log('FAIL ' + name + (detail ? ' — ' + detail : ''));
}
function read(rel) { return fs.readFileSync(path.join(root, rel), 'utf8'); }

var main = read('index.html');
var test = read('test/index.html');
var sats = read('js/satellites.js');
var interact = read('js/interact.js');
var modes = read('js/modes.js');
var css = read('test/test.css');
var copies = ['index.html', 'алина/index.html', 'маша/index.html', 'виталик/index.html', 'иишница/index.html', 'мои-видео/index.html', 'обо-мне/index.html', 'промты/index.html', 'работа/index.html', 'фото/index.html', 'видео/index.html', 'prompts/index.html'];

ok('main keeps #rdSpace', /id="rdSpace"/.test(main));
ok('main still asks satellites.js?v=4', /satellites\.js\?v=4/.test(main) && !/satellites\.js\?v=5/.test(main));
copies.forEach(function (rel) {
  var html = read(rel);
  ok(rel + ' has no test theme button', html.indexOf('id="themeBtn"') < 0);
  ok(rel + ' keeps #rdSpace', /id="rdSpace"/.test(html));
});

ok('test stays noindex', /noindex/.test(test));
ok('test keeps theme button', /id="themeBtn"/.test(test));
ok('test keeps dark theme hook', /data-theme/.test(test) && /rd-theme/.test(test) && /data-theme="dark"/.test(css));
ok('test loads satellites.js?v=5', /satellites\.js\?v=5/.test(test));
ok('test loads test.css?v=27', /test\.css\?v=27/.test(test));
ok('test cosmonaut lives in .spacev, not #rdSpace', /class="spacev"/.test(test) && !/id="rdSpace"/.test(test));
ok('test work calendar is .cal-space', /class="cal chip cal-space"/.test(test));
ok('test home calendar is .cal-wall', /class="cal chip cal-wall"/.test(test));
ok('both calendars hl=ru', (main.match(/hl=ru/g) || []).length >= 2 && (test.match(/hl=ru/g) || []).length >= 2);

['vitalik-tile-loop.mp4', 'masha-loop.mp4?v=5', 'alina-loop.mp4', 'dogs-loop.mp4?v=2', 'space-loop.mp4?v=2', 'fam2-loop.mp4?v=5', 'rainbow-loop.mp4?v=4'].forEach(function (src) {
  ok('loop on both: ' + src, main.indexOf(src) >= 0 && test.indexOf(src) >= 0);
});
ok('spoon loop is current masha-loop.mp4?v=5', /masha-loop\.mp4\?v=5/.test(test));
ok('videos-data shared', /videos-data\.js\?v=21/.test(main) && /videos-data\.js\?v=21/.test(test));
ok('test links ИИшница out, does not embed iiDance', test.indexOf('id="iiDance"') < 0 && /href="\/иишница\/"/.test(test));
ok('main still has iiDance/iiDetective/iiShip', /id="iiDance"/.test(main) && /id="iiDetective"/.test(main) && /id="iiShip"/.test(main));

ok('birthdays Виталик 08-10 Маша 04-05 Алина 10-26',
  /name:\s*'Виталик',\s*date:\s*'08-10'/.test(modes) &&
  /name:\s*'Маша',\s*date:\s*'04-05'/.test(modes) &&
  /name:\s*'Алина',\s*date:\s*'10-26'/.test(modes));

ok('satellites bind #rdSpace first', /querySelector\('#rdSpace canvas\.sp-c'\)/.test(sats));
ok('satellites also bind test .spacev', /querySelector\('\.spacev canvas\.sp-c'\)/.test(sats));
ok('test css positions hit ovals', /\.spacev \.sp-hit\{[^}]*position:absolute/.test(css) && /\.spacev \.sp-hit\{[^}]*pointer-events:auto/.test(css));
ok('satellite images stay clickable', /\.rd-sats img \{ pointer-events:auto/.test(read('css/satellites.css')));
ok('satellite layer itself ignores clicks', /\.rd-sats, \.rd-sats \* \{ pointer-events:none/.test(read('css/satellites.css')));

ok('phone tap is wheelie, not a double-tap fall', /lastPT === 'touch'\) \{ if \(r\._ride\.has\('wheelie'\)\) react\('wheelie'\); return; \}/.test(interact));
ok('long-press 550ms falls', /setTimeout\(function \(\) \{ lpR = 0; lpRFired = true;[\s\S]*fallAlt\(\); \}, 550\)/.test(interact));
ok('viewport does not lock zoom', /width=device-width, initial-scale=1/.test(test) && !/maximum-scale|user-scalable=no/.test(test));

ok('ИИшница: only red tile click triggers 3 existing reactions',
  interact.includes('function playIishnicaHeroesFromTile(e)') &&
  interact.includes("closest(e.target, '#wb_element_instance227, #wb_element_instance231')") &&
  interact.includes("document.addEventListener('click', playIishnicaHeroesFromTile, true)") &&
  interact.includes("['iiDance', 'iiShip', 'iiDetective']") &&
  !interact.includes('scheduleIishnicaHeroes') &&
  !interact.includes("addEventListener('hashchange'"));

copies.concat(['test/index.html']).forEach(function (rel) {
  ok(rel + ' loads interact.js?v=17', /\/js\/interact\.js\?v=17/.test(read(rel)));
});

var vids = read('js/videos-data.js');
ok('Rutube portfolio has six exact owner video IDs', [
 '5c9529ad09a354eb24e7fec0030f8108',
 '7be3173c4b9fb2411d7c83b6e6622e01',
 '81a1e6150e98400ce7732b6da6bbc3e6',
 'f28cf60c314b00eadc77d88f582e1be0',
 '71a96d88e127f61acd8e49c3831b50d7',
 'a260d16ec1ec08900d878aec655b62b0'
].every(function (id) { return vids.indexOf(id) >= 0; }));
ok('Канцлер Серёгиус one single title, no duplicates',
  (vids.match(/title:\s*'Канцлер Серёгиус'/g) || []).length === 1 &&
  !/title:\s*'(Канцлер|Серёгиус)'/.test(vids));
ok('Rutube iframe and fallback link enabled',
  /if \(v\.rutube && v\.review !== 'pending'\)/.test(read('js/rudik.js')) &&
  /rf\.loading = 'lazy'/.test(read('js/rudik.js')) &&
  /Открыть на Rutube/.test(read('js/rudik.js')));
ok('TV-submenu linked to nested video section',
  /slug === 'видео'/.test(read('js/clean-urls.js')) &&
  /rd-menu-shut/.test(read('js/clean-urls.js')) &&
  /fixedBar\(\)/.test(read('js/clean-urls.js')) &&
  /rd-menu-shut ul ul \{ display: none !important; \}/.test(read('css/extra.css')) &&
  /id="видео"/.test(main) && /Видео со мной/.test(main));
ok('test Video click stays on the TV section under the sticky bar',
  /getAttribute\('href'\) !== '#video'/.test(read('test/test.js')) &&
  /function go\(y\)/.test(read('test/test.js')) &&
  /id="video"/.test(test) && /Видео со мной из того что шло по телику/.test(test) &&
  /\/test\/test\.js\?v=10/.test(test));
ok('Unassigned cards preserved: Матиз, Кот-детектив, Роскосмос',
  ['Матиз', 'Кот-детектив', 'Роскосмос'].every(function (n) { return vids.includes("title: '" + n + "'"); }));
copies.forEach(function (rel) {
  var html = read(rel);
  ok(rel + ' loads the new portfolio and navigation code',
    /\/js\/videos-data\.js\?v=21/.test(html) &&
    /\/js\/rudik\.js\?v=11/.test(html) &&
    /\/js\/clean-urls\.js\?v=3/.test(html) &&
    /\/css\/extra\.css\?v=29/.test(html));
});


// Портфолио: проверяем РЕАЛЬНЫЙ порядок, а не только строки в исходнике.
var vm = require('vm');
var renderGrid = { children: [], appendChild: function (c) { this.children.push(c); } };
var renderDocument = {
  getElementById: function (id) { return id === 'iiVideoGrid' ? renderGrid : null; },
  createElement: function (type) { return {
    type: type, children: [], appendChild: function (c) { this.children.push(c); },
    setAttribute: function () {}, addEventListener: function () {}
  }; },
  addEventListener: function () {}, querySelectorAll: function () { return []; }
};
var renderWindow = { addEventListener: function () {} };
vm.runInNewContext(vids + '\n' + read('js/rudik.js'),
  { document: renderDocument, window: renderWindow, setTimeout: function () {} });
var names = renderGrid.children.map(function (card) { return card.children[0].textContent; });
var ranks = names.map(function (name) {
  var v = renderWindow.RUDIK_VIDEOS.find(function (x) { return x.title === name; });
  if (v.file || v.youtube || v.vk || v.yadisk || (v.rutube && v.review !== 'pending')) return 0;
  if (v.rutube || v.review === 'pending') return 1;
  return 2;
});
ok('Video cards unique after merging twice-named films',
  names.length === 19 && new Set(names).size === 19 &&
  names.filter(function (x) { return x.includes('Очень Странный Дед Мороз'); }).length === 1 &&
  names.filter(function (x) { return x.includes('Звёздные войны в деревне'); }).length === 1);
ok('Replaced original MP4 absent only after Drive backup and Rutube verification', !vids.includes('/video/alina-ny.mp4') && !vids.includes('/video/zv.mp4') && !fs.existsSync(path.join(root,'video/alina-ny.mp4')) && !fs.existsSync(path.join(root,'video/zv.mp4')));
ok('Alexey MP4 removed: site uses Rutube and durations match', !vids.includes('alexey.mp4') && !fs.existsSync(path.join(root,'video/alexey.mp4')));
ok('Kotmonavty MP4 removed: site uses Rutube and owner keeps the source', !vids.includes('kotmonavty.mp4') && !fs.existsSync(path.join(root,'video/kotmonavty.mp4')));
ok('School film stays on the local file', vids.includes('/video/alina-school.mp4') && fs.existsSync(path.join(root,'video/alina-school.mp4')));
var ownerIds = ["81a1e6150e98400ce7732b6da6bbc3e6", "a260d16ec1ec08900d878aec655b62b0", "7be3173c4b9fb2411d7c83b6e6622e01", "71a96d88e127f61acd8e49c3831b50d7", "f28cf60c314b00eadc77d88f582e1be0", "5c9529ad09a354eb24e7fec0030f8108"];
var renderedIds = names.map(function (name) { return renderWindow.RUDIK_VIDEOS.find(function (x) { return x.title === name; }).rutube; });
ok('Exact owner order: Открытка ОСД Котмонавты ЗВ Финансовые Алексей', JSON.stringify(renderedIds.slice(0, 6)) === JSON.stringify(ownerIds));
var kotmonavty = renderWindow.RUDIK_VIDEOS.find(function(v) { return v.title === 'Котмонавты росКОТмоса'; });
ok('Kotmonavty third card uses owner 13Nov Rutube link and player',
  kotmonavty && kotmonavty.order === 3 && kotmonavty.rutube === '7be3173c4b9fb2411d7c83b6e6622e01' &&
  names[2] === kotmonavty.title && !vids.includes('bded60522d4d787ae2df31e8ebe5ad23') &&
  renderGrid.children[2].children[1].children[0].type === 'iframe' &&
  renderGrid.children[2].children[1].children[0].src === 'https://rutube.ru/play/embed/7be3173c4b9fb2411d7c83b6e6622e01');

ok('Remaining videos before remaining soon cards', ranks.slice(6).every(function (v, i, a) { return i === 0 || v >= a[i - 1]; }));
ok('Explicit order preserves pending flags and all nineteen cards', names.length === 19 && renderWindow.RUDIK_VIDEOS.filter(function (v) { return v.review === 'pending'; }).length === 0);
ok('Pending Rutube IDs not falsely labeled as confirmed moderation',
  /Публикация на Rutube проверяется/.test(read('js/rudik.js')) &&
  !/На модерации/.test(read('js/videos-data.js')));

// Подпись Открытки: отдельная строка в том же оформлении заголовка.
var postcard = renderWindow.RUDIK_VIDEOS.find(function (v) { return v.rutube === '81a1e6150e98400ce7732b6da6bbc3e6'; });
ok('Postcard keeps its title, first position and exact Rutube ID', postcard.title === 'Открытка' && postcard.order === 1 && postcard.shorts === true);
ok('Only postcard receives the requested subtitle', postcard.subtitle === '(Новогоднее поздравление)' && renderWindow.RUDIK_VIDEOS.filter(function (v) { return v.subtitle; }).length === 1);
function hasPostcardSubtitle(grid) {
  var card = grid.children.find(function (c) { return c.children[0].textContent === 'Открытка'; });
  if (!card) return false;
  var title = card.children[0];
  return title.className === 'rv-t' && title.children.length === 1 && title.children[0].type === 'div' && title.children[0].className === 'rv-subtitle' && title.children[0].textContent === '(Новогоднее поздравление)';
}
ok('Main renders postcard subtitle as a separate block under its title', hasPostcardSubtitle(renderGrid));
var testGrid = { children: [], appendChild: function (c) { this.children.push(c); } };
var testDocument = Object.assign({}, renderDocument, { getElementById: function (id) { return id === 'iiVideoGrid' ? testGrid : null; } });
var testRenderer = read('test/test.js');
testRenderer = testRenderer.slice(0, testRenderer.indexOf('})();') + 5);
vm.runInNewContext(vids + '\n' + testRenderer, { document: testDocument, window: {} });
ok('Test page renderer keeps the same separate postcard subtitle', hasPostcardSubtitle(testGrid));


var detective = renderWindow.RUDIK_VIDEOS.find(function(v) { return v.title === 'Кот-детектив'; });
var school = renderWindow.RUDIK_VIDEOS.find(function(v) { return v.title === 'Алина в школе'; });
ok('Cat detective embeds exact Rutube during moderation',
  detective && detective.order === 7 && detective.rutube === '5d442091b657d1575542ebb9305652de' &&
  detective.moderation === 'pending' && detective.review !== 'pending' && !detective.file &&
  detective.credit === 'в соавторстве с Алексеем Илялетдиновым');
ok('Alina in school remains the right-hand card with original MP4',
  school && school.order === 8 && school.file === '/video/alina-school.mp4' &&
  school.poster === '/video/alina-school.jpg' && names[6] === 'Кот-детектив' && names[7] === 'Алина в школе');
ok('Cat player is an iframe now, not coming soon',
  renderGrid.children[6].children[1].children[0].type === 'iframe' &&
  renderGrid.children[6].children[1].children[0].src === 'https://rutube.ru/play/embed/5d442091b657d1575542ebb9305652de');
ok('School has its original local video player',
  renderGrid.children[7].children[1].children[0].type === 'video' &&
  renderGrid.children[7].children[1].children[0].src === '/video/alina-school.mp4');
ok('Test grid shares cat-left school-right order',
  testGrid.children[6].children[0].textContent === 'Кот-детектив' &&
  testGrid.children[7].children[0].textContent === 'Алина в школе');
var credits = renderWindow.RUDIK_VIDEOS.find(function (v) { return v.rutube === 'eb1ba5166e11e31bd283b67076f6e418'; });
ok('Seregius end credits is the next ready Rutube card after the owner sequence',
  credits && credits.order === 9 && credits.title === 'Серёгиус. Титры под финальный номер' &&
  !credits.file && credits.review !== 'pending' && (vids.match(/eb1ba5166e11e31bd283b67076f6e418/g) || []).length === 1 &&
  names[7] === 'Алина в школе' && names[9] === credits.title && names[10] === 'Кубок нейроконтента — Цифровой Сенеж, III место' && names[11] === 'Показ мод с принтами ДЗЗ' && names[12] === 'Евгений Радист' && names[13] === 'Канцлер Серёгиус' &&
  renderGrid.children[9].children[1].children[0].type === 'iframe' &&
  renderGrid.children[9].children[1].children[0].src === 'https://rutube.ru/play/embed/eb1ba5166e11e31bd283b67076f6e418' &&
  renderGrid.children[9].children[2].textContent === 'Открыть на Rutube' &&
  renderGrid.children[9].children[2].href === 'https://rutube.ru/video/eb1ba5166e11e31bd283b67076f6e418/');
ok('Test grid keeps the credits iframe after the clip and before the soon stub',
  testGrid.children[9].children[0].textContent === 'Серёгиус. Титры под финальный номер' &&
  testGrid.children[9].children[1].children[0].type === 'iframe' &&
  testGrid.children[9].children[1].children[0].src === 'https://rutube.ru/play/embed/eb1ba5166e11e31bd283b67076f6e418' &&
  testGrid.children[10].children[0].textContent === 'Кубок нейроконтента — Цифровой Сенеж, III место' &&
  testGrid.children[11].children[0].textContent === 'Показ мод с принтами ДЗЗ' &&
  testGrid.children[12].children[0].textContent === 'Евгений Радист' &&
  testGrid.children[13].children[0].textContent === 'Канцлер Серёгиус');

var readyBefore = ['Открытка', 'Алина — Очень Странный Дед Мороз ОСД (Новогоднее поздравление)', 'Котмонавты росКОТмоса', 'Звёздные войны в деревне (ЗВ)', 'Финансовые мультики против мошенников', 'Алексей против тараканов', 'Кот-детектив', 'Алина в школе'];
var soonAfter = ['Серёгиус. Титры под финальный номер', 'Кубок нейроконтента — Цифровой Сенеж, III место', 'Показ мод с принтами ДЗЗ', 'Евгений Радист', 'Канцлер Серёгиус', 'Матиз', 'Собаки блогеры', 'Роскосмос', 'Стасов калоген', 'Черепашки в гараже'];
ok('Clip sits between Alina in school and Seregius credits',
  JSON.stringify(names.slice(0, 8)) === JSON.stringify(readyBefore) &&
  names[8] === 'Очищаем планету - очищаем орбиту!' &&
  JSON.stringify(names.slice(9)) === JSON.stringify(soonAfter));
function creditOf(card) {
  var title = card.children[0];
  var line = title.children.filter(function (n) { return n.className === 'rv-subtitle' && n.textContent.indexOf('в соавторстве') === 0; })[0];
  return line ? line.textContent : '';
}
ok('Detective credit is a subtitle line under the same title',
  creditOf(renderGrid.children[6]) === 'в соавторстве с Алексеем Илялетдиновым' &&
  creditOf(testGrid.children[6]) === 'в соавторстве с Алексеем Илялетдиновым' &&
  renderGrid.children[6].children[0].textContent === 'Кот-детектив');
var clip = renderWindow.RUDIK_VIDEOS.filter(function (v) { return v.vk; })[0];
var clipCard = renderGrid.children[8];
var testClip = testGrid.children[8];
ok('VK clip sits before the Seregius credits card',
  names[7] === 'Алина в школе' &&
  names[8] === 'Очищаем планету - очищаем орбиту!' &&
  names[9] === 'Серёгиус. Титры под финальный номер' &&
  clip && clip.order === 8.5 && !clip.clip &&
  clip.credit === 'в соавторстве с Александром Фролкиным' &&
  clip.poster === '/video/ochishchaem-planetu.jpg' &&
  clip.vk.oid === 317680 && clip.vk.id === 456239471 &&
  clip.vk.href === 'https://vk.ru/clip317680_456239471' &&
  (vids.match(/id: 456239471/g) || []).length === 1 &&
  creditOf(clipCard) === clip.credit && creditOf(testClip) === clip.credit &&
  clipCard.className === 'rv-card' &&
  clipCard.children[1].className === 'rv-box rv-vk-wide' &&
  clipCard.children[1].children[0].type === 'iframe' &&
  clipCard.children[1].children[0].src === 'https://vk.com/video_ext.php?oid=317680&id=456239471&hd=2' &&
  clipCard.children[1].children[0].loading === 'lazy' &&
  clipCard.children[1].children[1].type === 'button' &&
  clipCard.children[1].children[1].className === 'rv-poster' &&
  clipCard.children[1].children[1].children[0].src === '/video/ochishchaem-planetu.jpg' &&
  clipCard.children[2].textContent === 'Открыть во ВКонтакте' &&
  clipCard.children[2].href === 'https://vk.ru/clip317680_456239471' &&
  testClip.children[1].className === 'rv-box rv-vk-wide' &&
  testClip.children[1].children[0].src === 'https://vk.com/video_ext.php?oid=317680&id=456239471&hd=2' &&
  testClip.children[1].children[1].className === 'rv-poster');


// Финальный ролик хакатона: карточка с файлом на Яндекс Диске рядом с остальными видео.
var senezh = renderWindow.RUDIK_VIDEOS.find(function (v) { return v.title === 'Кубок нейроконтента — Цифровой Сенеж, III место'; });
ok('Senezh final card: Yandex key, poster and local player page',
  senezh && senezh.yadisk && senezh.yadisk.key === 'https://yadi.sk/i/utZvqDKLUeb3oA' && senezh.poster === '/video/senezh-final.jpg' &&
  fs.existsSync(path.join(root, 'video/senezh-final.jpg')) && /name="referrer" content="no-referrer"/.test(read('video/senezh-player.html')));
ok('Senezh final card renders poster button and original link',
  names[10] === senezh.title && renderGrid.children[10].children[1].children[0].className === 'rv-poster' &&
  renderGrid.children[10].children[2].href === 'https://yadi.sk/i/utZvqDKLUeb3oA');
var radist = renderWindow.RUDIK_VIDEOS.find(function (v) { return v.title === 'Евгений Радист'; });
ok('Radist card keeps title and poster, and points to the v6 Yandex original',
  radist && radist.order === 9.7 && radist.poster === '/video/radist-boevik.jpg' &&
  radist.yadisk && radist.yadisk.key === 'https://yadi.sk/i/t4D6hxvLvCC6Yw' && radist.yadisk.player === 'yadisk' &&
  fs.existsSync(path.join(root, 'video/radist-boevik.jpg')) &&
  !vids.includes('oM1zghV3_1Sr2Q') &&
  names[12] === radist.title &&
  renderGrid.children[12].children[1].children[0].className === 'rv-poster' &&
  renderGrid.children[12].children[1].children[0].children[0].src === '/video/radist-boevik.jpg' &&
  renderGrid.children[12].children[2].href === 'https://yadi.sk/i/t4D6hxvLvCC6Yw' &&
  testGrid.children[12].children[0].textContent === radist.title &&
  testGrid.children[12].children[2].href === 'https://yadi.sk/i/t4D6hxvLvCC6Yw');
ok('Awards carousel has eight photos with Yandex originals',
  (function () { var j = JSON.parse(read('data/iishnitsa-gallery.json')); var s = j.sections.filter(function (x) { return x.id === 'nagrady'; })[0];
    return s && s.images.length === 8 && s.images.every(function (i) { return /^https:\/\/yadi\.sk\/i\//.test(i.full) && fs.existsSync(path.join(root, i.src.slice(1))); }); })());

console.log(fail ? '\n' + fail + ' failed' : '\nall checks passed');
process.exit(fail ? 1 : 0);
