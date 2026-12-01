// crops.js — every crop Sunny Acres grows: its look, its schedule, its price.
// A crop grows one stage per watered day. Its favourite season pays +1 yield.
(function () {
  'use strict';

  var CROPS = {
    carrot: {
      name: 'Carrot', emoji: '🥕', seedPrice: 3, sellPrice: 7,
      daysToGrow: 2, stages: 3, favourite: 'spring',
      colour: '#e67e22', leaf: '#2e9e44',
      blurb: 'Quick and steady. Loves spring.'
    },
    lettuce: {
      name: 'Lettuce', emoji: '🥬', seedPrice: 2, sellPrice: 5,
      daysToGrow: 2, stages: 3, favourite: 'spring',
      colour: '#7bc043', leaf: '#4c9a2a',
      blurb: 'Cheap, fast, leafy.'
    },
    tomato: {
      name: 'Tomato', emoji: '🍅', seedPrice: 5, sellPrice: 12,
      daysToGrow: 3, stages: 4, favourite: 'summer',
      colour: '#e63946', leaf: '#2e9e44',
      blurb: 'A summer classic. Worth the wait.'
    },
    sunflower: {
      name: 'Sunflower', emoji: '🌻', seedPrice: 6, sellPrice: 15,
      daysToGrow: 4, stages: 4, favourite: 'summer',
      colour: '#f4c542', leaf: '#2e9e44',
      blurb: 'Tall, bright, slow to bloom.'
    },
    pumpkin: {
      name: 'Pumpkin', emoji: '🎃', seedPrice: 8, sellPrice: 20,
      daysToGrow: 5, stages: 4, favourite: 'autumn',
      colour: '#f47c20', leaf: '#3e7d32',
      blurb: 'The autumn jackpot. Five days.'
    },
    strawberry: {
      name: 'Strawberry', emoji: '🍓', seedPrice: 7, sellPrice: 18,
      daysToGrow: 4, stages: 4, favourite: 'autumn',
      colour: '#e63956', leaf: '#2e9e44',
      blurb: 'Sweet autumn berries.'
    }
  };

  function cropIds() { return Object.keys(CROPS); }

  function crop(id) { return CROPS[id]; }

  // Yield of one ripe crop: 1, plus 1 when harvested in its favourite season.
  function cropYield(id, season) {
    var c = CROPS[id];
    return c.favourite === season ? 2 : 1;
  }

  // Stage index (0..stages-1) from watered days so far.
  function cropStage(id, wateredDays) {
    var c = CROPS[id];
    var s = Math.floor((wateredDays / c.daysToGrow) * c.stages);
    return Math.min(s, c.stages - 1);
  }

  function cropIsRipe(id, wateredDays) {
    return wateredDays >= CROPS[id].daysToGrow;
  }

  window.SunnyCrops = {
    list: cropIds,
    get: crop,
    yieldOf: cropYield,
    stageOf: cropStage,
    isRipe: cropIsRipe
  };
})();
