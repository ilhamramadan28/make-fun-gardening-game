// garden.js — the beds: a 6 x 4 grid of plots. Plant, water, grow, harvest.
// A plot holds one crop, its watered-days count, and whether it was watered today.
(function () {
  'use strict';

  var COLS = 6;
  var ROWS = 4;

  function emptyPlot() {
    return { crop: null, wateredDays: 0, wateredToday: false };
  }

  function newGarden() {
    var plots = [];
    for (var i = 0; i < COLS * ROWS; i++) plots.push(emptyPlot());
    return { cols: COLS, rows: ROWS, plots: plots };
  }

  function plotAt(garden, col, row) {
    if (col < 0 || col >= garden.cols || row < 0 || row >= garden.rows) return null;
    return garden.plots[row * garden.cols + col];
  }

  function plantPlot(garden, col, row, cropId) {
    var p = plotAt(garden, col, row);
    if (!p || p.crop) return false;
    p.crop = cropId;
    p.wateredDays = 0;
    p.wateredToday = false;
    return true;
  }

  function waterPlot(garden, col, row) {
    var p = plotAt(garden, col, row);
    if (!p || !p.crop || p.wateredToday) return false;
    p.wateredToday = true;
    return true;
  }

  function clearPlot(garden, col, row) {
    var p = plotAt(garden, col, row);
    if (!p || !p.crop) return false;
    p.crop = null;
    p.wateredDays = 0;
    p.wateredToday = false;
    return true;
  }

  function harvestPlot(garden, col, row) {
    var p = plotAt(garden, col, row);
    if (!p || !p.crop) return null;
    if (!window.SunnyCrops.isRipe(p.crop, p.wateredDays)) return null;
    var id = p.crop;
    p.crop = null;
    p.wateredDays = 0;
    p.wateredToday = false;
    return id;
  }

  // Overnight: every watered crop grows one watered day; soil dries out.
  // Returns how many crops grew.
  function nextDay(garden) {
    var grew = 0;
    for (var i = 0; i < garden.plots.length; i++) {
      var p = garden.plots[i];
      if (p.crop && p.wateredToday) {
        p.wateredDays += 1;
        grew += 1;
      }
      p.wateredToday = false;
    }
    return grew;
  }

  function plantedCount(garden) {
    var n = 0;
    for (var i = 0; i < garden.plots.length; i++) if (garden.plots[i].crop) n++;
    return n;
  }

  function ripeCount(garden) {
    var n = 0;
    for (var i = 0; i < garden.plots.length; i++) {
      var p = garden.plots[i];
      if (p.crop && window.SunnyCrops.isRipe(p.crop, p.wateredDays)) n++;
    }
    return n;
  }

  window.SunnyGarden = {
    cols: COLS,
    rows: ROWS,
    create: newGarden,
    at: plotAt,
    plant: plantPlot,
    water: waterPlot,
    clear: clearPlot,
    harvest: harvestPlot,
    overnight: nextDay,
    planted: plantedCount,
    ripe: ripeCount
  };
})();
