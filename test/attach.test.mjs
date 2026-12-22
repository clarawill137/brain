// Способы привязываться, тропы пар, стержень, алкоголь: node --test test/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../core/psyche.js';
import { STYLES, STYLE_IDS, styleId, styleLine, STYLE_EASE, STYLE_OBJECT, statusHabit, statusFlip, TROPES, TROPE_IDS, tropeLine, tropeMul, ownSide, sideOf, tropeText, pairNow, pairLine, wedNorm, wedSpan, wedDay, wedLine, kidNorm, kidSpan, kidLine, rejectOf, normSpine, hasSpine, spineLine } from '../core/attach.js';
import { tie, pairStats, lens, afterHurt } from '../core/bonds.js';
import { combos } from '../core/drives.js';
import { hints } from '../core/hints.js';
import { STAGE_AT, stageOf, tolOf, drink, sober, boozeNow, DRUNK, HUNG, SEEN, SEEN_HUNG, playerTips } from '../core/booze.js';

const POS = ['near', 'quiet', 'threat', 'apart', 'hurt', 'rival'];
const LOVED = tie({ love: 100, closeness: 100, trust: 80 });
const COSMIC = tie({}, { cosmic: true });

test('способы: у каждого — свои слова во всех пяти положениях, без рода', () => {
    for (const id of STYLE_IDS) {
        assert.ok(STYLES[id].name && STYLES[id].how);
        if (id === 'secure') { for (const p of POS) assert.equal(styleLine(id, p), ''); continue; }
        for (const p of POS) {
            const t = styleLine(id, p);
            assert.ok(t.length > 30, `${id}.${p}`);
            assert.ok(!/(^|[^а-яё])(он|она|ему|ей|заслужил|привязан|должен|готов|сам)([^а-яё]|$)/i.test(t), `${id}.${p}: без рода — «${t}»`);
        }
    }
    const all = STYLE_IDS.filter(x => x !== 'secure').map(id => styleLine(id, 'hurt'));
    assert.equal(new Set(all).size, all.length, 'после удара каждый ведёт себя по-своему');
});

test('способы: читаются по id и по названию', () => {
    assert.equal(styleId('guard'), 'guard');
    assert.equal(styleId('Намертво'), 'fuse');
    assert.equal(styleId('сторож'), 'guard');
    assert.equal(styleId('в броне'), 'armor');
    assert.equal(styleId('что-то'), '');
    assert.equal(styleId(''), '');
});

test('способ красит умные статы пары: намертво — страшнее потерять и ревнивее, в броне — хуже успокаивается', () => {
    const v = { E: { wor: -30 }, dr: { bond: 50 }, bel: 0.5 };
    const plain = pairStats(LOVED, v);
    const fuse = pairStats(LOVED, { ...v, style: 'fuse' });
    const armor = pairStats(LOVED, { ...v, style: 'armor' });
    const serve = pairStats(LOVED, { ...v, style: 'serve' });
    assert.ok(fuse.dread > plain.dread && fuse.fuse > plain.fuse);
    assert.ok(armor.haven < plain.haven && armor.fuse < plain.fuse);
    assert.ok(serve.blur >= plain.blur && serve.fuse < plain.fuse);
    for (const st of [fuse, armor, serve]) for (const k of ['blur', 'haven', 'fuse', 'dread']) assert.ok(st[k] >= 0 && st[k] <= 100);
    assert.deepEqual(pairStats(LOVED, { ...v, style: '', reject: 1 }), plain, 'без способа и раны — как раньше');
});

test('рана отвержения: не уверен в своём месте и в хороший день; некрупный уход читает громче, сильный — не выше', () => {
    const calm = { E: { wor: 10 }, dr: { bond: 70 }, bel: 0 };
    assert.equal(pairStats(LOVED, calm).insecure, 0);
    const hurt = pairStats(LOVED, { ...calm, reject: 1.6 });
    assert.ok(hurt.insecure >= 0.1 && hurt.dread > pairStats(LOVED, calm).dread);
    assert.equal(rejectOf({ reject: 9 }), 2);
    assert.equal(rejectOf({}), 1);
    const st = pairStats(LOVED, calm);
    const a = lens({ loss: 2 }, LOVED, st, { reject: 1 }).kmul.loss;
    const b = lens({ loss: 2 }, LOVED, st, { reject: 2 }).kmul.loss;
    assert.equal(a, 1.2);
    assert.ok(b > a && b <= 1.3);
    assert.equal(lens({ loss: 3 }, LOVED, st, { reject: 2 }).kmul.loss, undefined, 'поручень: сильное линза не усиливает');
});

test('после удара от своего: способ решает, тянуться или закрыться; космическая — остаётся', () => {
    const sure = pairStats(LOVED, { E: { wor: 20 }, dr: { bond: 80 } });
    assert.equal(afterHurt(LOVED, sure), 'mend');
    assert.equal(afterHurt(LOVED, sure, 'armor'), 'guard');
    assert.equal(afterHurt(LOVED, sure, 'test'), 'guard');
    assert.equal(afterHurt(LOVED, { insecure: 0.9 }, 'fuse'), 'mend', 'залипает — цепляется, даже когда не уверен');
    assert.equal(afterHurt(COSMIC, sure, 'armor'), 'stay');
});

test('комбинации говорят его словами: ревность, удар от своего, тревога за своего', () => {
    const s = () => ({ ...P.fresh(), dr: { bond: 60, safe: 60, free: 60, need: 60, quiet: 60, novel: 60 } });
    const dom = { id: '', step: 0 };
    const plain = combos({ s: s(), dom, hurt: 'stay', stay: 'quiet', cosmic: true });
    const guard = combos({ s: s(), dom, hurt: 'stay', stay: 'quiet', cosmic: true, style: 'guard' });
    assert.match(plain.find(c => c.id === 'stay').t, /ни слова упрёка/);
    assert.match(guard.find(c => c.id === 'stay').t, /остаётся на посту/);
    assert.match(combos({ s: s(), dom, hurt: 'stay', stay: 'fierce', cosmic: true, style: 'guard' }).find(c => c.id === 'stay').t, /говорит в лицо/, 'злость говорит в лицо у любого');
    assert.match(combos({ s: s(), dom, jeal: 'open', style: 'test' }).find(c => c.id === 'jealous').t, /с издёвкой/);
    assert.match(combos({ s: s(), dom, worry: true, cosmic: true, style: 'fix' }).find(c => c.id === 'reckless').t, /превращает в задачу[\s\S]*цена сейчас не в счёт/);
    assert.match(combos({ s: s(), dom, worry: true, dear: true, style: 'serve' }).find(c => c.id === 'threat').t, /рефлекс/);
    assert.ok(!combos({ s: s(), dom, worry: true, dear: true }).some(c => c.id === 'threat'), 'без способа — как раньше');
});

test('тропы: строка пары, тёмная сторона — только под давлением, романтика — три вида', () => {
    for (const id of TROPE_IDS) assert.ok(TROPES[id].name && TROPES[id].dyn.length > 30 && TROPES[id].dark.length > 20 && TROPES[id].soft.length > 15, id);
    const calm = tropeLine({ id: 'hybrid', rom: 'yes' }, 'Хеди');
    assert.match(calm, /^с Хеди — равные/);
    assert.match(calm, /это любовь, и оба это знают/);
    assert.ok(!/под давлением|сейчас —|поднач/.test(calm), 'в обычную минуту — только ядро: шутить или молчать, модели не диктуем');
    assert.match(tropeLine({ id: 'hybrid', rom: 'hint' }, 'Наташа', true), /нет названия[\s\S]*вслух этого нет[\s\S]*под давлением вылезает другое[\s\S]*не умеет другого отпустить[\s\S]*тесно всем остальным/);
    assert.match(tropeLine({ id: 'sisters', rom: 'no' }, 'Елена', true), /подначки пропадают первыми — не от покоя, а от напряжения/);
    assert.ok(!/это любовь|вслух этого/.test(tropeLine({ id: 'kin', rom: 'no' }, 'Тони')));
    assert.equal(tropeLine({ id: 'нет такого' }, 'Хеди'), '');
    assert.equal(tropeLine(null, 'Хеди'), '');
});

test('тропы: подначки — в игривую минуту, в тихую — тишина; любовь бывает и без единой подколки', () => {
    const play = tropeLine({ id: 'hybrid', rom: 'yes' }, 'Хеди', false, 'play');
    assert.match(play, /сейчас — подначивают друг друга на риск[\s\S]*это любовь, и оба это знают/);
    const soft = tropeLine({ id: 'hybrid', rom: 'yes' }, 'Хеди', false, 'soft');
    assert.match(soft, /сейчас — им хватает тишины вдвоём[\s\S]*это любовь, и сейчас она тихая: нежность без единой подначки/);
    assert.ok(!/на риск|оба это знают/.test(soft));
    const hint = tropeLine({ id: 'hybrid', rom: 'hint' }, 'Наташа', false, 'soft');
    assert.match(hint, /рука, задержавшаяся дольше нужного/);
    assert.ok(!/сразу шутка/.test(hint), 'в тихую минуту несказанное не прячут за шуткой');
    assert.match(tropeLine({ id: 'sisters', rom: 'no' }, 'Елена', false, 'soft'), /молчание не неловкое/);
    assert.match(tropeLine({ id: 'sisters', rom: 'no' }, 'Елена', false, 'play'), /шутят по-чёрному/);
    // под давлением минута не важна: показывается тёмная сторона
    const dark = tropeLine({ id: 'hybrid', rom: 'yes' }, 'Хеди', true, 'soft');
    assert.ok(!/сейчас —|она тихая/.test(dark));
    assert.match(dark, /под давлением вылезает другое/);
    // у перемирия игривой минуты нет вовсе
    assert.ok(!/сейчас —/.test(tropeLine({ id: 'truce', rom: 'no' }, 'Тони', false, 'play')));
});

test('способы: в тихую минуту у каждого своя тишина; «редкий покой» говорит его словами', () => {
    assert.match(styleLine('guard', 'quiet'), /пост сдаёт/);
    assert.match(styleLine('test', 'quiet'), /не колет вовсе/);
    assert.match(styleLine('armor', 'quiet'), /броня снимается молча: ни шуток, ни дела/);
    const s = { ...P.fresh(), strain: 5, dr: { bond: 90, safe: 95, free: 60, need: 60, quiet: 60, novel: 60 } };
    const dom = { id: '', step: 0 };
    assert.match(combos({ s, dom }).find(c => c.id === 'rest').t, /редкий покой/);
    assert.match(combos({ s, dom, style: 'test' }).find(c => c.id === 'rest').t, /не колет вовсе/);
});

test('троп меняет, что у этих двоих задевает: только некрупное', () => {
    assert.deepEqual(tropeMul('kin', { bound: 2, fun: 1 }), { bound: 1.2 });
    assert.deepEqual(tropeMul('kin', { bound: 3 }), {}, 'поручень: сильное троп не трогает');
    assert.deepEqual(tropeMul('sisters', { blow: 1, open: 2 }), { blow: 0.85, open: 1.25 });
    assert.deepEqual(tropeMul('', { warm: 2 }), {});
});

test('стержень: в тихой сцене — чем живёт; под давлением — хочу против нужно; шатается убеждение — начинает видеть', () => {
    const sp = normSpine({ goal: 'искупить всё, что сделал Солдат', need: 'поверить, что его можно любить и таким', view: 'за всё платят', fear: 'снова стать оружием', face: 'тем, на кого можно положиться', junk: 1 });
    assert.equal(sp.junk, undefined);
    assert.ok(hasSpine(sp) && !hasSpine(normSpine({})) && !hasSpine(null));
    assert.match(spineLine(sp, 'calm'), /^чем живёт: искупить/);
    assert.ok(!/нужно другое/.test(spineLine(sp, 'calm')));
    const press = spineLine(sp, 'press');
    assert.match(press, /читает через своё: за всё платят[\s\S]*боится: снова стать оружием[\s\S]*хочет выглядеть тем/);
    assert.ok(!/добивается|нужно другое/.test(press), 'хочу и нужно — только на развилке');
    assert.match(spineLine(sp, 'choice'), /^решает из своего «хочу»: искупить[\s\S]*нужно другое: поверить[\s\S]*пока не видит[\s\S]*боится: снова стать оружием/);
    assert.ok(!/хочет выглядеть|читает через/.test(spineLine(sp, 'choice')));
    assert.match(spineLine(sp, 'choice', true), /уже начинает это видеть/);
    assert.match(spineLine(sp, 'choice', 1), /уже начинает это видеть/);
    assert.match(spineLine(sp, 'choice', 2), /впервые может выбрать второе, даже ценой первого/);
    assert.equal(spineLine(normSpine({}), 'press'), '');
});

test('темперамент хранит способ, рану, алкоголь и стержень', () => {
    const t = P.normTemper({ attach: 'guard', reject: 5, booze: 40, spine: { goal: '  искупить   вину ', x: 1 }, v: 8 });
    assert.equal(t.attach, 'guard');
    assert.equal(t.reject, 2);
    assert.equal(t.booze, 6);
    assert.deepEqual(t.spine, { goal: 'искупить вину', need: '', view: '', fear: '', face: '' });
    assert.equal(t.v, 8);
    const d = P.normTemper();
    assert.equal(d.attach, '');
    assert.equal(d.reject, 1);
    assert.equal(d.booze, 1);
});

// ───────────── алкоголь ─────────────

test('алкоголь: бокал — навеселе, много — пьян, дальше — по стадиям', () => {
    assert.deepEqual(STAGE_AT.map(x => stageOf(x)), [1, 2, 3, 4]);
    const s = {};
    drink(s, 1);
    assert.equal(stageOf(s.bac), 1);
    drink(s, 2);
    assert.equal(stageOf(s.bac), 2);
    drink(s, 3);
    assert.equal(stageOf(s.bac), 4);
    assert.equal(s.blank, true, 'с третьей стадии вечер запомнится кусками');
    assert.ok(s.bac <= 100);
    assert.equal(drink({}, 0), 0);
    const sip = {};
    drink(sip, 1); drink(sip, 1, 1, 0.4); drink(sip, 1, 1, 0.4);
    assert.equal(stageOf(sip.bac), 1, 'тот же бокал из поста в пост — всё ещё навеселе');
});

test('алкоголь: суперсолдата почти не берёт, и похмелья у него нет', () => {
    const s = {};
    drink(s, 3, 4);
    assert.equal(stageOf(s.bac), 0);
    drink(s, 3, 4); drink(s, 3, 4); drink(s, 3, 4); drink(s, 3, 4);
    assert.ok(stageOf(s.bac) >= 1);
    sober(s, 12, 4);
    assert.equal(s.bac, 0);
    assert.equal(s.hung, undefined);
    assert.equal(tolOf({ booze: 50 }), 6);
    assert.equal(tolOf({}), 1);
});

test('алкоголь: трезвеет со временем; после настоящей пьянки — похмелье, после бокала — нет', () => {
    const one = {};
    drink(one, 1);
    sober(one, 3);
    assert.equal(one.bac, 0);
    assert.ok(!one.hung);
    const s = {};
    drink(s, 3); drink(s, 2);
    assert.equal(stageOf(s.bac), 3);
    sober(s, 2);
    assert.ok(s.bac > 0 && !s.hung, 'ещё пьян');
    sober(s, 6);
    assert.equal(s.hung.lvl, 2, 'тяжёлое: был сильно пьян');
    assert.ok(s.hung.left > 12);
    sober(s, 10);
    assert.ok(s.hung && s.bac === 0, 'алкоголя нет, похмелье есть');
    sober(s, 14);
    assert.equal(s.hung, null);
    assert.equal(s.blank, false);
});

test('алкоголь: длинный пропуск времени съедает похмелье («проспался»)', () => {
    const s = {};
    drink(s, 3);
    assert.equal(stageOf(s.bac), 2);
    sober(s, 9);
    assert.equal(s.hung.lvl, 1);
    assert.ok(s.hung.left < 9, `утром осталось ${s.hung.left} ч`);
    const z = {};
    drink(z, 3);
    sober(z, 48);
    assert.ok(!z.hung, 'через двое суток — ни следа');
});

test('близорукость: в компании теплее и страх глуше; одному с тяжёлым — темнее и страшнее', () => {
    const fun = boozeNow({ bac: 45 }, { company: true });
    const dark = boozeNow({ bac: 45 }, { heavy: true });
    assert.equal(fun.stage, 2);
    assert.ok(fun.off.val > 0 && dark.off.val < 0);
    assert.ok(fun.threat < 1 && dark.threat > 1);
    assert.ok(fun.amp > 1 && fun.amp <= 1.6);
    assert.ok(fun.loose && fun.bold && !fun.blank);
    assert.ok(boozeNow({ bac: 60 }, {}).blank);
    assert.ok(boozeNow({ bac: 85 }, {}).off.aro < 0, 'в дрова — клонит, а не заводит');
    const none = boozeNow({ bac: 0 }, {});
    assert.equal(none.stage, 0);
    assert.equal(none.amp, 1);
    assert.deepEqual(none.off, { val: 0, aro: 0, ctl: 0, wor: 0 });
});

test('похмелье: нервы тоньше, сил меньше; тревожному достаётся ещё тревога и вина', () => {
    const easy = boozeNow({ bac: 0, hung: { lvl: 1, left: 8 } }, { prone: 0 });
    const hard = boozeNow({ bac: 0, hung: { lvl: 2, left: 8 } }, { prone: 1 });
    assert.equal(easy.hung, 1);
    assert.ok(easy.raw > 1 && easy.willCap < 100 && easy.strainIn > 0);
    assert.ok(easy.off.val < 0 && easy.off.aro < 0);
    assert.equal(easy.off.wor, 0);
    assert.ok(hard.off.wor < 0 && hard.off.ctl < easy.off.ctl);
    assert.ok(hard.raw > easy.raw && hard.willCap < easy.willCap);
    // само по себе похмелье чувства не создаёт — только делает всё плохое ближе
    const E = Object.fromEntries(P.AXES.map(a => [a, hard.off[a]]));
    assert.equal(P.dominant(E).id, '');
    for (const k of [1, 2, 3, 4]) assert.ok(DRUNK[k].length > 40);
    for (const k of [1, 2]) assert.ok(HUNG[k].length > 40);
});

test('опьянение само по себе страхом не становится', () => {
    for (const bac of [20, 45, 60, 90]) {
        const b = boozeNow({ bac }, {});
        assert.equal(P.dominant(Object.fromEntries(P.AXES.map(a => [a, b.off[a]]))).id, '', `стадия ${b.stage}`);
    }
});

test('подсказки: пьян, с похмелья, стержень', () => {
    const base = { s: { ...P.fresh(), dr: { bond: 60, safe: 60, free: 60, need: 60, quiet: 60, novel: 60 } }, t: P.normTemper(), dom: { id: '', step: 0 }, fore: {} };
    assert.match(hints({ ...base, booze: { stage: 2 } }).help.join('|'), /скажет больше обычного/);
    assert.match(hints({ ...base, dom: { id: 'low', step: 2 }, booze: { stage: 2 } }).help.join('|'), /раздувает именно это/);
    assert.match(hints({ ...base, booze: { stage: 3 } }).help.join('|'), /завтра не вспомнит/);
    const h = hints({ ...base, booze: { stage: 0, hung: 1, blank: true } });
    assert.match(h.help.join('|'), /с похмелья: тише/);
    assert.match(h.expect.join('|'), /помнит кусками/);
    const sp = hints({ ...base, spine: { need: 'поверить, что его можно любить', fear: 'снова стать оружием' } });
    assert.match(sp.help.join('|'), /на деле нужно: поверить/);
    assert.match(sp.hurt.join('|'), /главный страх: снова стать оружием/);
});

test('персонаж игрока: что видно со стороны и подсказки — когда выветрится и чего ждать наутро', () => {
    for (const k of [1, 2, 3, 4]) assert.ok(SEEN[k].length > 20);
    for (const k of [1, 2]) assert.ok(SEEN_HUNG[k].length > 20);
    const s = {};
    drink(s, 3);
    const tips = playerTips(s, 1).join('|');
    assert.match(tips, /под градусом: что на первом плане/);
    assert.match(tips, /выветрится примерно за 6 ч истории/);
    assert.match(tips, /наутро — похмелье, на полдня/);
    drink(s, 3);
    const hard = playerTips(s, 1).join('|');
    assert.match(hard, /наутро — тяжёлое похмелье/);
    assert.match(hard, /помниться кусками/);
    assert.match(playerTips({ bac: 20 }, 1).join('|'), /похмелья с такого не будет/);
    assert.match(playerTips({ bac: 50, bacPeak: 50 }, 4).join('|'), /похмелья не будет/);
    assert.match(playerTips({ bac: 0, hung: { lvl: 1, left: 7.4 } }, 1).join('|'), /похмелье ещё ~7 ч истории/);
    assert.deepEqual(playerTips({ bac: 0 }, 1), []);
});

// ───────────── 0.9 ─────────────

test('что с кем работает: у каждого способа — своя подсказка; несогласие выходит по-разному', () => {
    for (const id of STYLE_IDS.filter(x => x !== 'secure')) {
        assert.ok(STYLE_EASE[id].length > 30, id);
        assert.ok(['mute', 'cold', 'fight', 'control'].includes(STYLE_OBJECT[id]), id);
    }
    assert.equal(STYLE_EASE.secure, undefined);
    const s = () => ({ ...P.fresh(), dr: { bond: 60, safe: 60, free: 60, need: 60, quiet: 60, novel: 60 } });
    const dom = { id: '', step: 0 };
    assert.match(combos({ s: s(), dom, mute: 'mute' }).find(c => c.id === 'mute').t, /возражение застревает в горле/);
    assert.match(combos({ s: s(), dom, mute: 'cold' }).find(c => c.id === 'mute').t, /холодную вежливость/);
    assert.match(combos({ s: s(), dom, mute: 'fight' }).find(c => c.id === 'mute').t, /колкостью не по делу/);
    assert.match(combos({ s: s(), dom, mute: 'control' }).find(c => c.id === 'mute').t, /обходной план/);
    assert.ok(!combos({ s: s(), dom }).some(c => c.id === 'mute'));
    assert.match(combos({ s: s(), dom, dare: true }).find(c => c.id === 'dare').t, /поднимает ставку/);
    assert.ok(!combos({ s: s(), dom: { id: 'fear', step: 2 }, dare: true }).some(c => c.id === 'dare'), 'когда страшно — не до азарта');
    const base = { s: s(), t: P.normTemper(), dom: { id: 'anger', step: 2 }, fore: {} };
    const h = hints({ ...base, ease: STYLE_EASE.guard, mute: 'mute' }).help.join('|');
    assert.match(h, /с ним работает: не требовать слов о чувствах/);
    assert.match(h, /молчит из преданности/);
    assert.ok(!/с ним работает/.test(hints({ ...base, dom: { id: '', step: 0 }, ease: STYLE_EASE.guard }).help.join('|')), 'когда всё ровно — подсказка не нужна');
});

test('качели статуса: уверенного придавило — видно; тихого вынесло наверх — тоже; середина не качается', () => {
    assert.equal(statusHabit({ base: { ctl: 5, wor: 0 } }, 'fix'), 'high');
    assert.equal(statusHabit({ base: { ctl: -6, wor: -10 } }, 'serve'), 'low');
    assert.equal(statusHabit({ base: { ctl: 0, wor: 0 } }, 'guard'), '');
    assert.equal(statusHabit({ base: { ctl: 20, wor: 0 } }, ''), 'high');
    assert.equal(statusFlip('high', { id: 'shame', step: 2 }), 'drop');
    assert.equal(statusFlip('high', { id: 'fear', step: 3 }), 'drop');
    assert.equal(statusFlip('high', { id: 'shame', step: 1 }), '', 'первая ступень позу не ломает');
    assert.equal(statusFlip('high', { id: 'anger', step: 3 }), '', 'злость уверенного — не падение');
    assert.equal(statusFlip('low', { id: 'anger', step: 2 }), 'rise');
    assert.equal(statusFlip('low', { id: '', step: 0 }, true), 'rise');
    assert.equal(statusFlip('low', { id: 'shame', step: 3 }), '');
    assert.equal(statusFlip('', { id: 'shame', step: 3 }), '');
    const s = { ...P.fresh(), dr: { bond: 60, safe: 60, free: 60, need: 60, quiet: 60, novel: 60 } };
    assert.match(combos({ s, dom: { id: 'shame', step: 2 }, status: 'drop' }).find(c => c.id === 'drop').t, /привычная уверенность слетела/);
    assert.match(combos({ s, dom: { id: '', step: 0 }, status: 'rise' }).find(c => c.id === 'rise').t, /непривычно выпрямляется/);
});

// ───────────── 0.10 ─────────────

test('новые тропы: создатель и творение, один уже любит; «намертво» бывает в одну сторону', () => {
    assert.match(tropeLine({ id: 'maker', rom: 'no' }, 'Вальден', true), /узнаёт в себе его руку[\s\S]*убить не выходит и простить не выходит/);
    assert.match(tropeLine({ id: 'uneven', rom: 'hint' }, 'Тео', false, 'soft'), /несимметрично[\s\S]*сейчас — тот, кто любит, ничего не просит/);
    assert.deepEqual(tropeMul('uneven', { warm: 2, loss: 1, blow: 2 }), { warm: 1.2, loss: 1.15 });
    const p = { a: 'Хеди', b: 'Баки', own: 'a' };
    assert.equal(ownSide(p, 'Хеди'), true);
    assert.equal(ownSide(p, 'Баки'), false, 'у одного уже намертво, у другого только начинается');
    assert.equal(ownSide({ ...p, own: 'both' }, 'Баки'), true);
    assert.equal(ownSide({ ...p, own: '' }, 'Хеди'), false);
    assert.equal(ownSide(null, 'Хеди'), false);
    assert.equal(ownSide({ a: 'Хеди Барлоу', b: 'Баки Барнс', own: 'b' }, 'Баки', (x, y) => x.split(' ')[0] === y.split(' ')[0]), true);
});

// ───────────── 0.14 ─────────────
test('0.14: способы «закаляет» и «лепит под себя» — свои цифры, свой ответ на удар, своя подсказка', () => {
    assert.equal(styleId('закаляет'), 'forge');
    assert.equal(styleId('лепит под себя'), 'mold');
    const v = { E: { wor: -30 }, dr: { bond: 50 }, bel: 0.5 };
    const plain = pairStats(LOVED, v);
    const forge = pairStats(LOVED, { ...v, style: 'forge' });
    const mold = pairStats(LOVED, { ...v, style: 'mold' });
    assert.ok(forge.dread < plain.dread && forge.fuse < plain.fuse && forge.blur >= plain.blur, 'закаляет: потерять не боится, не ревнует, удар прощает');
    assert.ok(mold.fuse > plain.fuse && mold.blur < plain.blur && mold.dread > plain.dread, 'лепит под себя: ревнует как собственник и несогласия не прощает');
    const sure = pairStats(LOVED, { E: { wor: 20 }, dr: { bond: 80 } });
    assert.equal(afterHurt(LOVED, sure, 'mold'), 'guard');
    assert.equal(afterHurt(COSMIC, sure, 'forge'), 'stay');
    for (const id of ['forge', 'mold']) {
        assert.ok(STYLE_EASE[id].length > 30 && STYLE_OBJECT[id]);
        assert.ok(!/(^|[^а-яё])(он|она|ему|ей|его|её|сам|сама|должен|готов)([^а-яё]|$)/i.test(`${STYLES[id].how} ${STYLES[id].kind} ${STYLE_EASE[id]}`), `${id}: без рода`);
        assert.equal(statusHabit({ base: {} }, id), 'high');
    }
    assert.match(styleLine('forge', 'threat'), /до края даёт пройти без помощи, а на краю гибели вмешивается/);
    assert.match(styleLine('mold', 'hurt'), /несогласие своего человека читает как предательство/);
});

test('0.14: у тропа со сторонами каждому — свои слова; не сказано, кто первый, — общая строка', () => {
    const same = (x, y) => x === y;
    const withLead = TROPE_IDS.filter(k => TROPES[k].lead);
    assert.deepEqual(withLead, ['sibling', 'mentor', 'maker', 'uneven', 'parent', 'erased', 'anchor']);
    for (const k of withLead) {
        const p = { a: 'А', b: 'Б', id: k, rom: 'no', lead: 'a' };
        assert.equal(sideOf(p, 'А', same), 'lead');
        assert.equal(sideOf(p, 'Б', same), 'other');
        const one = tropeLine(p, 'Б', false, '', 'lead'), two = tropeLine(p, 'А', false, '', 'other'), both = tropeLine(p, 'Б');
        assert.ok(one !== two && one !== both && two !== both, `${k}: три разные строки`);
        for (const sd of ['lead', 'other']) for (const key of ['dyn', 'play', 'soft', 'dark']) {
            const txt = TROPES[k].sides[sd][key];
            if (txt) assert.ok(!/(^|[^а-яё])(он|она|ему|ей|сам|сама|должен|готов|вырос|вырастил|выковал)([^а-яё]|$)/i.test(txt), `${k}.${sd}.${key}: без рода — «${txt}»`);
        }
    }
    assert.equal(sideOf({ a: 'А', b: 'Б', id: 'erased' }, 'А', same), '', 'первый не назван');
    assert.equal(sideOf({ a: 'А', b: 'Б', id: 'hybrid', lead: 'a' }, 'А', same), '', 'у тропа сторон нет');
    const er = { a: 'А', b: 'Б', id: 'erased', rom: 'no', lead: 'b' };
    assert.match(pairLine(er, 'А', { side: sideOf(er, 'Б', same) }), /^с А — помнит всё, что между ними было, а в ответ — чистый лист/);
    assert.match(pairLine(er, 'Б', { side: sideOf(er, 'А', same), dark: true }), /^с Б — не помнит между ними ничего[\s\S]*под давлением вылезает другое: чужое знание о себе настораживает/);
    assert.match(pairLine({ ...er, lead: '' }, 'А'), /один помнит всё, что между ними было, другой не помнит ничего/);
    assert.equal(tropeText('anchor', 'soft', 'lead'), 'редкая минута, когда ничего не надо держать: можно опереться в ответ');
    assert.equal(tropeText('hybrid', 'play', 'lead'), TROPES.hybrid.play, 'у тропа сторон нет — общее');
    assert.match(tropeLine({ a: 'А', b: 'Б', id: 'sibling', rom: 'no' }, 'Б', false, 'soft', 'other'), /здесь младший[\s\S]*сейчас — приваливается плечом и замолкает/);
    assert.match(tropeLine({ a: 'А', b: 'Б', id: 'maker', rom: 'no' }, 'Б', false, 'play', 'lead'), /сейчас — проверяет ходом и вопросом с двойным дном/);
    assert.deepEqual(tropeMul('erased', { warm: 2, loss: 2, blow: 2, threat: 3 }), { warm: 1.25, loss: 1.15 });
    assert.deepEqual(tropeMul('anchor', { bound: 1, threat: 3 }), { bound: 1.15 }, 'сильное троп не трогает');
});

test('0.14: брак — слой поверх тропа: срок считает код по дню истории; до свадьбы слоя нет', () => {
    assert.equal(wedNorm('24.12.2024'), '2024-12-24');
    assert.equal(wedNorm('2024-6-5'), '2024-06-05');
    assert.equal(wedNorm(' 2012 '), '2012');
    assert.equal(wedNorm('Да'), 'yes');
    assert.equal(wedNorm(true), 'yes');
    for (const x of ['', null, 'нет', 'скоро', '2024-13-40', false]) assert.equal(wedNorm(x), '');
    const T = '2024-12-27';
    assert.deepEqual(wedSpan('2024-12-24', T), { stage: 'fresh', text: '3 дня', days: 3, years: 0 });
    assert.equal(wedSpan('2024-12-27', T).text, 'с сегодняшнего дня');
    assert.equal(wedSpan('2024-12-06', T).text, '3 недели');
    assert.equal(wedSpan('2024-05-27', T).text, '7 месяцев');
    assert.deepEqual([wedSpan('2023-12-27', T).text, wedSpan('2023-12-27', T).stage], ['1 год', 'mid']);
    assert.deepEqual([wedSpan('2023-12-28', T).stage, wedSpan('2019-12-27', T).stage, wedSpan('2019-12-28', T).stage], ['fresh', 'long', 'mid']);
    assert.deepEqual([wedSpan('2012', T).text, wedSpan('2012', T).stage, wedSpan('2024', T).text], ['12 лет', 'long', 'первый год']);
    assert.equal(wedSpan('2025-01-10', T), null, 'на этот день ещё не женаты');
    assert.equal(wedSpan('2025', T), null);
    assert.equal(wedSpan('', T), null);
    assert.deepEqual(wedSpan('yes', T), { stage: '', text: '', days: null, years: null });
    assert.deepEqual(wedSpan('2012-06-01', ''), { stage: '', text: '', days: null, years: null }, 'день истории неизвестен — срок не считаем');
    assert.equal(wedLine('2024-12-24', T), 'женаты 3 дня — это ещё новое, и «мы» звучит непривычно');
    assert.equal(wedLine('2024-12-24', T, false, 'soft'), 'женаты 3 дня — слово «мы» ещё новое: взгляд то и дело находит кольцо');
    assert.equal(wedLine('2021-03-01', T), 'женаты 3 года', 'между первым годом и пятым — только срок');
    assert.equal(wedLine('2012', T, false, 'play'), 'женаты 12 лет — шутки старые, общие и понятные только двоим');
    assert.equal(wedLine('yes', T), 'женаты');
    assert.match(wedLine('2012', T, true), /^женаты 12 лет: хлопнуть дверью и уйти нельзя/);
    assert.equal(wedLine('2025-01-10', T), '');
    // годовщина — только при полной дате и не в день свадьбы
    assert.equal(wedDay('2012-12-27', T), 12);
    assert.equal(wedDay('2024-12-27', T), 0);
    assert.equal(wedDay('2012-12-26', T), 0);
    assert.equal(wedDay('2012', T), 0);
    // троп и романтика остаются, брак ложится сверху; пары без тропа это тоже касается
    const p = { a: 'А', b: 'Б', id: 'hybrid', rom: 'yes', wed: '2024-12-24' };
    assert.equal(pairLine(p, 'Б', { today: T }), `${tropeLine(p, 'Б')}; женаты 3 дня — это ещё новое, и «мы» звучит непривычно`);
    assert.match(pairLine(p, 'Б', { today: T, dark: true }), /под давлением вылезает другое: вдвоём безрассуднее[\s\S]*; женаты 3 дня: хлопнуть дверью и уйти нельзя — это и опора, и клетка$/);
    assert.equal(pairLine(p, 'Б', { today: '2016-05-01' }), tropeLine(p, 'Б'), 'в чате до свадьбы — как без неё');
    assert.equal(pairLine({ a: 'А', b: 'Б', id: '', rom: 'yes', wed: '2012' }, 'Б', { today: T }), 'с Б — женаты 12 лет: давно и привычно');
    assert.equal(pairLine({ a: 'А', b: 'Б', id: '', rom: 'no' }, 'Б', { today: T }), '');
    for (const tone of ['', 'soft', 'play']) for (const w of ['2024-12-24', '2012', '2021', 'yes']) assert.ok(!/(^|[^а-яё])(он|она|ему|ей|его|её|муж|жена|супруг|супруга)([^а-яё]|$)/i.test(wedLine(w, T, false, tone)), 'без рода');
});

// ───────────── 0.16 ─────────────
test('0.16: дети — у каждого способа свой родитель; троп «родитель и ребёнок»; общий ребёнок — слой поверх пары', () => {
    const kids = STYLE_IDS.map(id => STYLES[id].kid);
    assert.equal(new Set(kids).size, STYLE_IDS.length, 'родитель из каждого свой');
    for (const id of STYLE_IDS) {
        assert.ok(STYLES[id].kid.length > 40 && /^с ребёнком/.test(STYLES[id].kid), id);
        assert.ok(!/(^|[^а-яё])(он|она|ему|ей|его|её|сам|сама|должен|готов)([^а-яё]|$)/i.test(STYLES[id].kid), `${id}.kid: без рода`);
    }
    const p = { a: 'А', b: 'Б', id: 'parent', rom: 'no', lead: 'a' };
    assert.match(pairLine(p, 'Б', { side: sideOf(p, 'А') }), /^с Б — здесь родитель: отвечает за этого человека целиком/);
    assert.match(pairLine(p, 'А', { side: sideOf(p, 'Б'), tone: 'soft' }), /^с А — здесь ребёнок[\s\S]*сейчас — приходит под бок без слов/);
    assert.deepEqual(tropeMul('parent', { threat: 2, warm: 1, blow: 2 }), { threat: 1.2, warm: 1.15 });
    // слой: ждут или растят — считает код
    const T = '2024-12-27';
    assert.deepEqual([kidNorm('ждут'), kidNorm('Беременна'), kidNorm('да'), kidNorm('10.08.2025'), kidNorm('2018'), kidNorm('нет')], ['wait', 'wait', 'yes', '2025-08-10', '2018', '']);
    assert.deepEqual(kidSpan('wait', T), { due: true, text: '' });
    assert.deepEqual(kidSpan('2025-08-10', T), { due: true, text: '7 месяцев' });
    assert.deepEqual(kidSpan('2025-01-05', T), { due: true, text: '9 дней' });
    assert.deepEqual(kidSpan('2024-10-01', T), { due: false, text: '2 месяца' });
    assert.deepEqual(kidSpan('2018-03-01', T), { due: false, text: '6 лет' });
    assert.deepEqual(kidSpan('2018', T), { due: false, text: '6 лет' });
    assert.deepEqual(kidSpan('2026', T), { due: true, text: '' });
    assert.equal(kidSpan('', T), null);
    assert.equal(kidLine('wait', T), 'ждут ребёнка');
    assert.equal(kidLine('2025-08-10', T, false, 'soft'), 'ждут ребёнка (до срока — 7 месяцев) — планы теперь на троих, и рука сама тянется прикрыть');
    assert.match(kidLine('wait', T, true), /страх теперь за двоих/);
    assert.equal(kidLine('2018', T, false, '', 'fix'), `растят ребёнка (6 лет); ${STYLES.fix.kid}`, 'какой это родитель — из способа привязываться');
    assert.equal(kidLine('2018', T, false, '', ''), 'растят ребёнка (6 лет)');
    assert.match(kidLine('2018', T, true, '', 'fix'), /^растят ребёнка \(6 лет\): всё, что грозит ребёнку, отключает осторожность$/);
    // троп, брак и ребёнок — вместе; пара без тропа живёт и одним ребёнком
    const q = { a: 'А', b: 'Б', id: 'hybrid', rom: 'yes', wed: '2024-12-24', kid: 'wait' };
    assert.equal(pairLine(q, 'Б', { today: T, style: 'guard' }), `${tropeLine(q, 'Б')}; женаты 3 дня — это ещё новое, и «мы» звучит непривычно; ждут ребёнка`);
    assert.equal(pairLine({ a: 'А', b: 'Б', id: '', rom: 'no', kid: '2018' }, 'Б', { today: T, style: 'secure' }), `с Б — растят ребёнка (6 лет); ${STYLES.secure.kid}`);
});

test('0.18.1: «сторож» молчит о чувствах вслух, а не вообще', () => {
    for (const k of ['how', 'kind', 'near']) assert.ok(!/(?<!вслух )о чувствах молчит|(?<!вслух )молчит о чувствах/.test(STYLES.guard[k]), STYLES.guard[k]);
    assert.ok(!/молчит/.test(STYLES.guard.near), 'рядом со своим — про дело и охрану; сколько он говорит, решают карточка и лорбук');
});

test('0.19: пара — какая сейчас: сблизились — не «почти незнакомый», признались — не «вслух этого нет»', () => {
    const p = { a: 'А', b: 'Б', id: 'erased', rom: 'hint', lead: 'a', by: 'ai' };
    const line = (q, o = {}) => pairLine(q, 'Аня', { side: 'other', tone: 'soft', ...o });
    assert.match(line(p), /почти незнакомый/); assert.match(line(p), /вслух этого нет/);
    const now = line(pairNow(p, { near: true, said: true }));
    assert.match(now, /свой человек/); assert.ok(!/почти незнакомый|вслух этого нет/.test(now)); assert.match(now, /это любовь/);
    assert.match(pairLine(pairNow(p, { near: true }), 'Боб', { side: 'lead' }), /молчать о том, что знает, труднее/);
    assert.equal(p.rom, 'hint'); assert.equal(p.near, undefined);
    assert.equal(pairNow({ ...p, hand: true }, { said: true }).rom, 'hint');
    const kin = { a: 'А', b: 'Б', id: 'kin', rom: 'no' }; assert.equal(pairNow(kin, { near: true, said: true }), kin);
});
