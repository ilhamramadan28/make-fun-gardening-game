// seasons.js — Sunny Acres runs on a 28-day year: four seasons of seven days.
// Water carries between days; growth happens overnight for watered beds.
(function () {
  'use strict';

  var SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  var DAYS_PER_SEASON = 7;
  var DAYS_PER_YEAR = SEASONS.length * DAYS_PER_SEASON;

  var SEASON_EMOJI = { spring: '🌸', summer: '☀️', autumn: '🍂', winter: '❄️' };
  var SEASON_NAME = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };

  function seasonOfDay(day) {
    return SEASONS[Math.floor(((day - 1) % DAYS_PER_YEAR) / DAYS_PER_SEASON)];
  }

  function dayInSeason(day) {
    return ((day - 1) % DAYS_PER_SEASON) + 1;
  }

  function yearOfDay(day) {
    return Math.floor((day - 1) / DAYS_PER_YEAR) + 1;
  }

  function seasonEmoji(season) { return SEASON_EMOJI[season]; }
  function seasonName(season) { return SEASON_NAME[season]; }

  // Human label for the top bar, e.g. "Day 9 · Summer".
  function dayLabel(day) {
    return 'Day ' + day + ' · ' + SEASON_NAME[seasonOfDay(day)];
  }

  window.SunnySeasons = {
    seasons: SEASONS,
    daysPerSeason: DAYS_PER_SEASON,
    daysPerYear: DAYS_PER_YEAR,
    seasonOfDay: seasonOfDay,
    dayInSeason: dayInSeason,
    yearOfDay: yearOfDay,
    emoji: seasonEmoji,
    name: seasonName,
    label: dayLabel
  };
})();
