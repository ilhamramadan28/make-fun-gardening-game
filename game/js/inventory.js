// inventory.js — coins, seed packets and the harvest basket.
// Harvest sells at once for coins; seeds are bought with coins.
(function () {
  'use strict';

  function newInventory() {
    var seeds = {};
    window.SunnyCrops.list().forEach(function (id) { seeds[id] = 0; });
    seeds.carrot = 3;
    seeds.lettuce = 3;
    seeds.tomato = 1;
    return {
      coins: 40,
      seeds: seeds,
      harvest: {},
      soldTotal: 0,
      harvestedTotal: 0
    };
  }

  function buySeed(inv, cropId) {
    var c = window.SunnyCrops.get(cropId);
    if (inv.coins < c.seedPrice) return false;
    inv.coins -= c.seedPrice;
    inv.seeds[cropId] += 1;
    return true;
  }

  function spendSeed(inv, cropId) {
    if (inv.seeds[cropId] <= 0) return false;
    inv.seeds[cropId] -= 1;
    return true;
  }

  function sellHarvest(inv, cropId, count) {
    var c = window.SunnyCrops.get(cropId);
    var earned = c.sellPrice * count;
    inv.coins += earned;
    inv.soldTotal += earned;
    inv.harvestedTotal += count;
    inv.harvest[cropId] = (inv.harvest[cropId] || 0) + count;
    return earned;
  }

  function seedCount(inv, cropId) { return inv.seeds[cropId] || 0; }

  function harvestCount(inv, cropId) { return inv.harvest[cropId] || 0; }

  window.SunnyInventory = {
    create: newInventory,
    buy: buySeed,
    spend: spendSeed,
    sell: sellHarvest,
    seedsOf: seedCount,
    harvestOf: harvestCount
  };
})();
