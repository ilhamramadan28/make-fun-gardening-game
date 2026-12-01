// main.js — Sunny Acres: the game loop, input, drawing and the season calendar.
// Click a bed with a seed, the watering can or the shovel selected. Space ends the day.
// ?shot=start|play|end opens a fixed demo state for screenshots.
(function () {
  'use strict';

  var canvas = document.getElementById('garden');
  var ctx = canvas.getContext('2d');
  var W = canvas.width;
  var H = canvas.height;

  var PLOT = 118;
  var GAP = 14;
  var OX = 24;
  var OY = 30;

  var state = {
    day: 1,
    garden: window.SunnyGarden.create(),
    inv: window.SunnyInventory.create(),
    tool: 'can',
    seed: 'carrot',
    message: 'Pick a seed and plant it!'
  };

  var audioCtx = null;
  function blip(freq, dur) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.frequency.value = freq;
      o.connect(g);
      g.connect(audioCtx.destination);
      g.gain.setValueAtTime(0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.start();
      o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* sound is a garnish, never a blocker */ }
  }

  // ---- demo states for screenshots (?shot=...) ----

  function demoState(shot) {
    if (shot === 'play') {
      // Mid-game: beds at every stage, watering can in hand, seeds in stock.
      state.day = 10;
      state.tool = 'can';
      var plan = [
        ['carrot', 2], ['lettuce', 2], ['tomato', 1], ['sunflower', 0],
        ['tomato', 3], ['pumpkin', 1], ['strawberry', 2], ['carrot', 1],
        ['sunflower', 3], ['pumpkin', 3], ['lettuce', 0], ['tomato', 2],
        ['strawberry', 4], ['carrot', 0], ['sunflower', 1], ['pumpkin', 4],
        ['lettuce', 1], ['tomato', 0], ['carrot', 2], ['strawberry', 1],
        ['pumpkin', 0], ['sunflower', 2], ['lettuce', 2], ['tomato', 4]
      ];
      plan.forEach(function (cell, i) {
        var col = i % 6, row = Math.floor(i / 6);
        var p = window.SunnyGarden.at(state.garden, col, row);
        p.crop = cell[0];
        p.wateredDays = cell[1];
        p.wateredToday = (i % 3 === 0);
      });
      state.inv.seeds = { carrot: 4, lettuce: 2, tomato: 3, sunflower: 1, pumpkin: 2, strawberry: 2 };
      state.inv.coins = 86;
      state.inv.harvest = { carrot: 5, lettuce: 3, tomato: 2 };
      state.inv.soldTotal = 54;
      state.message = 'Water the thirsty beds, then end the day!';
    } else if (shot === 'end') {
      // Harvest day: ripe crops everywhere, a full basket, late summer.
      state.day = 14;
      state.tool = 'can';
      var ripe = [
        ['pumpkin', 5], ['tomato', 3], ['sunflower', 4], ['strawberry', 4],
        ['carrot', 2], ['lettuce', 2], ['tomato', 3], ['pumpkin', 5],
        ['sunflower', 4], ['strawberry', 4], ['carrot', 2], ['lettuce', 2],
        ['tomato', 3], ['pumpkin', 5], ['sunflower', 4], ['strawberry', 4],
        ['carrot', 2], ['lettuce', 2], ['tomato', 3], ['pumpkin', 5],
        ['sunflower', 4], ['strawberry', 4], ['carrot', 2], ['lettuce', 2]
      ];
      ripe.forEach(function (cell, i) {
        var col = i % 6, row = Math.floor(i / 6);
        var p = window.SunnyGarden.at(state.garden, col, row);
        p.crop = cell[0];
        p.wateredDays = cell[1];
        p.wateredToday = false;
      });
      state.inv.seeds = { carrot: 2, lettuce: 4, tomato: 1, sunflower: 2, pumpkin: 1, strawberry: 3 };
      state.inv.coins = 142;
      state.inv.harvest = { carrot: 8, lettuce: 6, tomato: 5, sunflower: 3, pumpkin: 2, strawberry: 4 };
      state.inv.soldTotal = 187;
      state.message = 'Everything is ripe — click a crop to harvest it!';
    }
    // 'start' (and anything else) keeps the fresh day-1 garden.
  }

  // ---- drawing ----

  function drawPlot(col, row) {
    var x = OX + col * (PLOT + GAP);
    var y = OY + row * (PLOT + GAP);
    var p = window.SunnyGarden.at(state.garden, col, row);
    ctx.fillStyle = p.wateredToday ? '#5a3a1a' : '#8a5a2b';
    roundRect(x, y, PLOT, PLOT, 10);
    ctx.fill();
    ctx.strokeStyle = '#6b4f2a';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (var f = 1; f <= 3; f++) {
      ctx.beginPath();
      ctx.moveTo(x + 10, y + f * (PLOT / 4));
      ctx.lineTo(x + PLOT - 10, y + f * (PLOT / 4));
      ctx.stroke();
    }
    if (!p.crop) return;
    drawCrop(x + PLOT / 2, y + PLOT / 2, p);
    if (window.SunnyCrops.isRipe(p.crop, p.wateredDays)) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = 'bold 15px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ RIPE ★', x + PLOT / 2, y + PLOT - 8);
    }
  }

  function drawCrop(cx, cy, p) {
    var c = window.SunnyCrops.get(p.crop);
    var stage = window.SunnyCrops.stageOf(p.crop, p.wateredDays);
    var maxStage = c.stages - 1;
    var t = maxStage === 0 ? 1 : stage / maxStage;
    var size = 12 + t * 30;
    // Leaves.
    ctx.fillStyle = c.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.45, cy + size * 0.25, size * 0.55, size * 0.28, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + size * 0.45, cy + size * 0.25, size * 0.55, size * 0.28, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Stem.
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.3);
    ctx.lineTo(cx, cy - size * 0.7);
    ctx.stroke();
    // Fruit / flower at the top, bigger with stage.
    ctx.font = Math.round(16 + t * 26) + 'px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.emoji, cx, cy - size * 0.55);
    // Stage dots.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < c.stages; i++) {
      ctx.beginPath();
      ctx.arc(cx - (c.stages - 1) * 7 + i * 14, cy + size * 0.75, 4, 0, Math.PI * 2);
      ctx.fill();
      if (i <= stage) {
        ctx.fillStyle = '#2e9e44';
        ctx.beginPath();
        ctx.arc(cx - (c.stages - 1) * 7 + i * 14, cy + size * 0.75, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
      }
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawGarden() {
    // Sky-to-grass backdrop behind the beds.
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#a8e063');
    grad.addColorStop(1, '#7ec850');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Sun.
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(W - 60, 44, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,213,79,0.35)';
    ctx.beginPath();
    ctx.arc(W - 60, 44, 38, 0, Math.PI * 2);
    ctx.fill();
    for (var row = 0; row < state.garden.rows; row++) {
      for (var col = 0; col < state.garden.cols; col++) drawPlot(col, row);
    }
    // Watering-can cursor hint.
    if (state.tool === 'can') {
      ctx.font = 'bold 15px Trebuchet MS, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#1b5e20';
      ctx.fillText('💧 Watering can in hand — click a bed to water it', OX, H - 12);
    } else if (state.tool === 'shovel') {
      ctx.font = 'bold 15px Trebuchet MS, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#4e342e';
      ctx.fillText('🪓 Shovel in hand — click a bed to clear it', OX, H - 12);
    }
  }

  // ---- HUD ----

  function renderCalendar() {
    var cal = document.getElementById('calendar');
    cal.innerHTML = '';
    var total = window.SunnySeasons.daysPerYear;
    for (var d = 1; d <= total; d++) {
      var s = window.SunnySeasons.seasonOfDay(d);
      var cell = document.createElement('div');
      cell.className = 'cal-day ' + s + (d === state.day ? ' today' : '') + (d < state.day ? ' past' : '');
      cell.textContent = window.SunnySeasons.dayInSeason(d);
      cell.title = window.SunnySeasons.name(s) + ' day ' + window.SunnySeasons.dayInSeason(d);
      cal.appendChild(cell);
    }
  }

  function renderSeeds() {
    var box = document.getElementById('seeds');
    box.innerHTML = '';
    window.SunnyCrops.list().forEach(function (id) {
      var c = window.SunnyCrops.get(id);
      var b = document.createElement('button');
      b.className = 'seed-btn' + (state.tool === 'seed' && state.seed === id ? ' selected' : '');
      b.disabled = window.SunnyInventory.seedsOf(state.inv, id) <= 0;
      b.innerHTML = c.emoji + ' ' + c.name + ' ×' + window.SunnyInventory.seedsOf(state.inv, id) +
        '<small>' + c.seedPrice + '🪙 · ' + c.daysToGrow + 'd · loves ' + window.SunnySeasons.name(c.favourite) + '</small>';
      b.title = c.blurb + ' Buy more in the shop below.';
      b.addEventListener('click', function () {
        state.tool = 'seed';
        state.seed = id;
        setMessage('Planting ' + c.name + ' — click a bed.');
        refresh();
      });
      box.appendChild(b);
      var buy = document.createElement('button');
      buy.className = 'seed-btn';
      buy.textContent = '+ Buy ' + c.name + ' (' + c.seedPrice + '🪙)';
      buy.disabled = state.inv.coins < c.seedPrice;
      buy.addEventListener('click', function () {
        if (window.SunnyInventory.buy(state.inv, id)) {
          blip(660, 0.08);
          setMessage('Bought a ' + c.name + ' seed packet.');
          refresh();
        }
      });
      box.appendChild(buy);
    });
  }

  function renderHarvest() {
    var list = document.getElementById('harvest-list');
    list.innerHTML = '';
    var any = false;
    window.SunnyCrops.list().forEach(function (id) {
      var n = window.SunnyInventory.harvestOf(state.inv, id);
      if (n > 0) {
        any = true;
        var c = window.SunnyCrops.get(id);
        var li = document.createElement('li');
        li.textContent = c.emoji + ' ' + c.name + ' ×' + n + ' — ' + (n * c.sellPrice) + '🪙';
        list.appendChild(li);
      }
    });
    if (!any) {
      var li = document.createElement('li');
      li.textContent = 'Nothing yet — harvest a ripe crop!';
      list.appendChild(li);
    }
    document.getElementById('harvest-total').textContent =
      'Sold: ' + state.inv.soldTotal + ' 🪙 · Harvested: ' + state.inv.harvestedTotal;
  }

  function setMessage(text) {
    state.message = text;
    document.getElementById('message').textContent = text;
  }

  function refresh() {
    document.getElementById('coins').textContent = '🪙 ' + state.inv.coins;
    document.getElementById('day-label').textContent = window.SunnySeasons.label(state.day);
    document.querySelectorAll('.tool').forEach(function (b) {
      b.classList.toggle('selected', state.tool === b.getAttribute('data-tool'));
    });
    renderCalendar();
    renderSeeds();
    renderHarvest();
    document.getElementById('message').textContent = state.message;
    drawGarden();
  }

  // ---- input ----

  function plotFromEvent(e) {
    var r = canvas.getBoundingClientRect();
    var mx = (e.clientX - r.left) * (W / r.width);
    var my = (e.clientY - r.top) * (H / r.height);
    var col = Math.floor((mx - OX) / (PLOT + GAP));
    var row = Math.floor((my - OY) / (PLOT + GAP));
    if (col < 0 || col >= state.garden.cols || row < 0 || row >= state.garden.rows) return null;
    var lx = (mx - OX) % (PLOT + GAP);
    var ly = (my - OY) % (PLOT + GAP);
    if (lx > PLOT || ly > PLOT) return null;
    return { col: col, row: row };
  }

  canvas.addEventListener('click', function (e) {
    var cell = plotFromEvent(e);
    if (!cell) return;
    var p = window.SunnyGarden.at(state.garden, cell.col, cell.row);
    if (state.tool === 'seed') {
      if (p.crop) { setMessage('That bed is already planted.'); refresh(); return; }
      if (!window.SunnyInventory.spend(state.inv, state.seed)) {
        setMessage('Out of ' + window.SunnyCrops.get(state.seed).name + ' seeds — buy more!');
        refresh();
        return;
      }
      window.SunnyGarden.plant(state.garden, cell.col, cell.row, state.seed);
      blip(520, 0.08);
      setMessage('Planted ' + window.SunnyCrops.get(state.seed).name + '! Water it today.');
    } else if (state.tool === 'can') {
      if (!p.crop) { setMessage('Nothing to water here — plant a seed first.'); refresh(); return; }
      if (window.SunnyGarden.water(state.garden, cell.col, cell.row)) {
        blip(880, 0.12);
        setMessage('Splish! Watered. It will grow overnight.');
      } else {
        setMessage('Already watered today.');
      }
    } else if (state.tool === 'shovel') {
      if (window.SunnyGarden.clear(state.garden, cell.col, cell.row)) {
        blip(220, 0.1);
        setMessage('Bed cleared.');
      } else {
        setMessage('Nothing to clear here.');
      }
    }
    // Clicking a ripe crop with any tool harvests it.
    var after = window.SunnyGarden.at(state.garden, cell.col, cell.row);
    if (after.crop && window.SunnyCrops.isRipe(after.crop, after.wateredDays) && state.tool !== 'shovel') {
      var id = window.SunnyGarden.harvest(state.garden, cell.col, cell.row);
      if (id) {
        var season = window.SunnySeasons.seasonOfDay(state.day);
        var count = window.SunnyCrops.yieldOf(id, season);
        var earned = window.SunnyInventory.sell(state.inv, id, count);
        blip(990, 0.12);
        setMessage('Harvested ' + window.SunnyCrops.get(id).name + ' ×' + count + ' — sold for ' + earned + '🪙!' +
          (window.SunnyCrops.get(id).favourite === season ? ' (favourite season bonus!)' : ''));
      }
    }
    refresh();
  });

  document.querySelectorAll('.tool').forEach(function (b) {
    b.addEventListener('click', function () {
      state.tool = b.getAttribute('data-tool');
      setMessage(state.tool === 'can' ? 'Watering can ready — click a bed.' : 'Shovel ready — click a bed to clear it.');
      refresh();
    });
  });

  document.getElementById('next-day').addEventListener('click', endDay);

  function endDay() {
    var grew = window.SunnyGarden.overnight(state.garden);
    state.day += 1;
    var season = window.SunnySeasons.seasonOfDay(state.day);
    blip(440, 0.15);
    setMessage('Day ' + state.day + ' — ' + window.SunnySeasons.name(season) + '. ' +
      grew + ' crop' + (grew === 1 ? '' : 's') + ' grew overnight.' +
      (window.SunnyGarden.ripe(state.garden) > 0 ? ' ' + window.SunnyGarden.ripe(state.garden) + ' ripe — harvest!' : ''));
    refresh();
  }

  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space') { e.preventDefault(); endDay(); }
    if (e.key === 'w' || e.key === 'W') { state.tool = 'can'; refresh(); }
    if (e.key === 'x' || e.key === 'X') { state.tool = 'shovel'; refresh(); }
    var ids = window.SunnyCrops.list();
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= ids.length) {
      state.tool = 'seed';
      state.seed = ids[n - 1];
      refresh();
    }
  });

  // ---- boot ----

  var params = new URLSearchParams(window.location.search);
  demoState(params.get('shot') || 'start');
  refresh();
})();
