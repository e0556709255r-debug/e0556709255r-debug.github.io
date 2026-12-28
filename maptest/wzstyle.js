// a map style that looks like Waze: light, simple, white streets with outlines, yellow main roads,
// orange highways, Hebrew names. Free vector tiles from OpenFreeMap (no key, no limits).
function wzStyle(dark, glyphs) {
  const C = dark ? {
    bg: '#1f2733', park: '#24382f', wood: '#233528', water: '#17304a', wline: '#1d3a57', bld: '#2a3442', bldL: '#323e4e',
    minor: '#3a4657', minorC: '#2b3442', sec: '#53617a', secC: '#2f394a', pri: '#8a7538', priC: '#5c4e25',
    mw: '#b0782c', mwC: '#6e4b1c', rail: '#46505e', txt: '#e3e8ef', halo: '#1f2733', town: '#ffffff', sub: '#aab4c2', hn: '#8f9bab'
  } : {
    bg: '#f3f1ec', park: '#d3ecc4', wood: '#cfe6c0', water: '#a9d8f5', wline: '#8fcaf0', bld: '#e6e2da', bldL: '#d9d4ca',
    minor: '#ffffff', minorC: '#d5d1c9', sec: '#fffbe6', secC: '#e0d6a8', pri: '#ffe27a', priC: '#e0b93c',
    mw: '#ffb84d', mwC: '#d98b1f', rail: '#c8c4bc', txt: '#3b4150', halo: '#ffffff', town: '#1f2430', sub: '#6d7482', hn: '#8a8f99'
  };
  const nm = ['coalesce', ['get', 'name:he'], ['get', 'name']];
  const z = (...a) => ['interpolate', ['exponential', 1.5], ['zoom'], ...a];
  const cls = (...c) => ['match', ['get', 'class'], c, true, false];
  const notTun = ['!=', ['get', 'brunnel'], 'tunnel'];
  const lines = (id, filt, color, width, extra) => ({ id, type: 'line', source: 'o', 'source-layer': 'transportation', filter: filt,
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: Object.assign({ 'line-color': color, 'line-width': width }, extra || {}) });
  // road widths (fill); casing = fill + 2 px
  const W = {
    minor: [12, 0.6, 14, 3, 16, 8, 18, 22, 20, 60],
    svc: [14, 0.5, 16, 3, 18, 10, 20, 30],
    sec: [9, 0.6, 12, 2, 14, 5, 16, 11, 18, 28, 20, 70],
    pri: [7, 0.6, 10, 1.5, 12, 3, 14, 7, 16, 14, 18, 34, 20, 80],
    mw: [5, 0.8, 8, 1.6, 10, 2.6, 12, 4, 14, 8, 16, 16, 18, 38, 20, 90]
  };
  const cas = a => a.map((v, i) => i % 2 ? v + (v < 1.5 ? 1 : 2.2) : v);
  const road = (key, filt, fill, casing, minz) => [
    Object.assign(lines('c_' + key, filt, casing, z(...cas(W[key]))), minz ? { minzoom: minz } : {}),
    Object.assign(lines('f_' + key, filt, fill, z(...W[key])), minz ? { minzoom: minz } : {})
  ];
  const isLine = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false];
  return {
    version: 8,
    glyphs: glyphs || 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { o: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': C.bg } },
      { id: 'wood', type: 'fill', source: 'o', 'source-layer': 'landcover', filter: cls('wood', 'grass', 'farmland'), paint: { 'fill-color': C.wood, 'fill-opacity': 0.55 } },
      { id: 'park', type: 'fill', source: 'o', 'source-layer': 'park', paint: { 'fill-color': C.park, 'fill-opacity': 0.9 } },
      { id: 'lu', type: 'fill', source: 'o', 'source-layer': 'landuse', filter: cls('cemetery', 'pitch', 'stadium', 'grass', 'recreation_ground', 'playground'), paint: { 'fill-color': C.park, 'fill-opacity': 0.7 } },
      { id: 'water', type: 'fill', source: 'o', 'source-layer': 'water', filter: notTun, paint: { 'fill-color': C.water } },
      { id: 'wway', type: 'line', source: 'o', 'source-layer': 'waterway', filter: notTun, paint: { 'line-color': C.wline, 'line-width': z(10, 0.5, 16, 3, 20, 8) } },
      { id: 'bld', type: 'fill', source: 'o', 'source-layer': 'building', minzoom: 14.5, paint: { 'fill-color': C.bld, 'fill-outline-color': C.bldL, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 15.5, 1] } },
      lines('rail', ['all', cls('rail', 'transit'), notTun], C.rail, z(10, 0.5, 16, 2, 20, 4), { 'line-dasharray': [3, 2] }),
      ...road('svc', ['all', isLine, cls('service', 'track')], C.minor, C.minorC, 14),
      ...road('minor', ['all', isLine, cls('minor')], C.minor, C.minorC, 12),
      ...road('sec', cls('secondary', 'tertiary'), C.sec, C.secC, 8),
      ...road('pri', cls('primary', 'trunk'), C.pri, C.priC, 6),
      ...road('mw', cls('motorway'), C.mw, C.mwC, 5),
      { id: 'rd_name', type: 'symbol', source: 'o', 'source-layer': 'transportation_name', minzoom: 13,
        filter: cls('minor', 'secondary', 'tertiary', 'primary', 'trunk', 'service'),
        layout: { 'symbol-placement': 'line', 'text-field': nm, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 13, 11, 17, 14], 'text-padding': 4 },
        paint: { 'text-color': C.txt, 'text-halo-color': C.halo, 'text-halo-width': 1.6 } },
      { id: 'mw_ref', type: 'symbol', source: 'o', 'source-layer': 'transportation_name', minzoom: 8,
        filter: ['all', cls('motorway', 'trunk', 'primary'), ['has', 'ref']],
        layout: { 'symbol-placement': 'line', 'symbol-spacing': 400, 'text-field': ['get', 'ref'], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-rotation-alignment': 'viewport' },
        paint: { 'text-color': dark ? '#1f2733' : '#ffffff', 'text-halo-color': C.mwC, 'text-halo-width': 3 } },
      { id: 'hn', type: 'symbol', source: 'o', 'source-layer': 'housenumber', minzoom: 17,
        layout: { 'text-field': ['get', 'housenumber'], 'text-font': ['Noto Sans Regular'], 'text-size': 11 },
        paint: { 'text-color': C.hn, 'text-halo-color': C.halo, 'text-halo-width': 1 } },
      { id: 'pl_sub', type: 'symbol', source: 'o', 'source-layer': 'place', minzoom: 12, filter: cls('suburb', 'neighbourhood', 'quarter', 'hamlet', 'isolated_dwelling'),
        layout: { 'text-field': nm, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 11, 16, 14], 'text-max-width': 8 },
        paint: { 'text-color': C.sub, 'text-halo-color': C.halo, 'text-halo-width': 1.6 } },
      { id: 'pl_town', type: 'symbol', source: 'o', 'source-layer': 'place', filter: cls('city', 'town', 'village'),
        layout: { 'text-field': nm, 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 6, ['match', ['get', 'class'], 'city', 13, 10], 12, ['match', ['get', 'class'], 'city', 20, 'town', 17, 15], 16, 20], 'text-max-width': 8 },
        paint: { 'text-color': C.town, 'text-halo-color': C.halo, 'text-halo-width': 2 } }
    ]
  };
}
