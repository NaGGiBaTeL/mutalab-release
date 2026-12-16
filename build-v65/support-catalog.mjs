export const supportPacks=Object.freeze({
 mutalab_sparks_25:25,mutalab_sparks_60:60,mutalab_sparks_150:150
});
export const supporterSupplies=Object.freeze({
 mutalab_coins_250:Object.freeze({name:'250 монет для улучшений',gold:250,dna:0}),
 mutalab_training_dna_120:Object.freeze({name:'120 ДНК для тренировок',gold:0,dna:120})
});
export const supportProducts=Object.freeze([...Object.keys(supportPacks),...Object.keys(supporterSupplies)]);
export const supportLooks=Object.freeze({
 gold:Object.freeze({name:'Золотой окрас',cost:15,description:'Золотистый окрас с искрами.'}),
 cosmic:Object.freeze({name:'Космическое сияние',cost:25,description:'Мерцающая звёздная пыль.'}),
 rainbow:Object.freeze({name:'Радужный хвост',cost:20,description:'Цветной хвост с плавным переливом.'}),
 ice:Object.freeze({name:'Ледяная кожа',cost:15,description:'Иней и голубые кристаллы.'}),
 pixel:Object.freeze({name:'Пиксельный стиль',cost:20,description:'Портрет из крупных пикселей.'}),
 holo:Object.freeze({name:'Голографические крылья',cost:30,description:'Переливчатые полупрозрачные крылья.'}),
 aurora:Object.freeze({name:'Северное сияние',cost:25,description:'Бирюзовое свечение вокруг монстра.'}),
 comet:Object.freeze({name:'След кометы',cost:50,description:'Золотые искры и тёплый шлейф.'}),
 prism:Object.freeze({name:'Призма',cost:90,description:'Переливчатая голографическая аура.'}),
 hologram:Object.freeze({name:'Голография',cost:150,description:'Белое свечение с фиолетовым бликом, который плавно проходит по спрайту.'})
});
