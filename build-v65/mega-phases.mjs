// Named second phases for the four solo bosses. Ordinary sector bosses keep
// their original single trait. One threshold and one counter per encounter.
export const phaseThreshold=.60;
export const megaPhases=Object.freeze({
 regen:Object.freeze({name:'Новая поросль',tactic:'Возьми огненного бойца: он быстрее снимет восстановленные ОЗ.',warning:'Готовит удар по всему отряду.',weak:'fire',counter:'Огонь',detail:'Один раз восстанавливает 10% максимального здоровья.'}),
 haste:Object.freeze({name:'Охота на тыл',tactic:'Поставь бойца воды в отряд, а лекаря прикрой защитником.',warning:'Готовит удар по всему отряду. В фазе II обычные удары идут в тыл.',weak:'water',counter:'Вода',detail:'Обычными ударами начинает преследовать заднюю линию. Защитник может перехватить удар.'}),
 tide:Object.freeze({name:'Глубинная волна',tactic:'Поставь крепких бойцов вперёд и возьми стража со щитом.',warning:'Готовит волну: основной удар придётся по уцелевшему бойцу переднего ряда.',weak:'leaf',counter:'Природа',detail:'Спецприём бьёт по передней линии и сильнее задевает остальных. Щиты снижают урон.'}),
 armor:Object.freeze({name:'Перезагрузка брони',tactic:'Возьми бойца техники, чтобы пробить второй щит.',warning:'Готовит удар по всему отряду.',weak:'tech',counter:'Техника',detail:'Снова ставит щит. Удары техники пробивают его.'})
});
export const megaPhaseInfo=trait=>Object.hasOwn(megaPhases,trait)?megaPhases[trait]:null;
