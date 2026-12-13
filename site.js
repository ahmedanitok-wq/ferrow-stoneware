// The whole range. Piece, type, glaze, code, width and height in mm, capacity in ml (0 = flat), pieces per carton, photo, what the photo shows.
const PRODUCTS = [
  ["Dinner plate","Plates","Rose","P27-RO",270,22,0,"8 plates","rose-c","Flat coral plate with a pale, upright rim"],
  ["Side plate","Plates","Rose","P22-RO",220,20,0,"12 plates","rose-a","Pale pink coupe plate with a soft grey edge"],
  ["Side plate","Plates","Oat","P20-OA",200,18,0,"12 plates","tray","Off-white plate with a low, upright rim"],
  ["Plate and charger","Plates","Oat","P30-OA",300,35,0,"4 pairs","oat-b","Speckled plate resting on a wider plate with a brown rim"],
  ["Cereal bowl","Bowls","Sea","B15-SE",150,60,550,"12 bowls","sea-a","Blue-grey bowl, darker along one side"],
  ["Low bowl","Bowls","Sea","B22-SE",220,45,800,"8 bowls","sea-c","Wide, shallow blue bowl with a bare brown rim"],
  ["Cereal bowl","Bowls","Rose","B15-RO",150,60,550,"12 bowls","rose-b","Deep pink bowl with a grey edge"],
  ["Rice bowl","Bowls","Cobalt","B13-CO",130,65,420,"12 bowls","cob-b","Speckled light blue bowl with throwing rings inside"],
  ["Rice bowl","Bowls","Oat","B13-OA",130,65,420,"12 bowls","oat-a","Speckled cream bowl with a brown ring inside"],
  ["Noodle bowl","Bowls","Celadon","B18-CE",180,80,1050,"8 bowls","cel-a","Deep grey-green bowl with fine speckles"],
  ["Rice bowl","Bowls","Iron","B13-IR",130,65,420,"12 bowls","rust-a","Rust-brown bowl with a glossy, streaked center"],
  ["Serving bowl","Serving bowls","Sea","S30-SE",300,75,2800,"4 bowls","sea-d","Large deep teal bowl with a bare tan rim"],
  ["Nesting bowls, set of three","Serving bowls","Cobalt","S28-CO",280,90,3000,"4 sets","cob-a","Three blue bowls stacked one inside the other"],
  ["Serving bowl","Serving bowls","Iron","S26-IR",260,80,2200,"4 bowls","iron","Large bowl, rust and pale blue inside with a near-black rim"],
  ["Mug","Cups and dishes","Rose","C09-RO",85,95,350,"12 mugs","mug-side","Coral mug on its side, with a bare brown clay base"],
  ["Tea bowl and saucer","Cups and dishes","Celadon","C11-CE",110,60,250,"6 pairs","cel-b","Pale green tea bowl on a matching saucer"],
  ["Dip dish","Cups and dishes","Celadon","D09-CE",90,35,90,"24 dishes","dip-cel","Small glossy green dish with an uneven edge"]
].map(([piece, type, glaze, code, w, h, ml, carton, photo, alt]) => ({ name: `${piece}, ${glaze.toLowerCase()} glaze`, type, glaze, code, w, h, ml, carton, photo: `img/products/${photo}.webp`, alt }));

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const unique = key => [...new Set(PRODUCTS.map(p => p[key]))];

// Nearest sixteenth of an inch: 121 mm is 4-3/4.
function toInch(mm) {
  let n = Math.round(mm / 25.4 * 16), d = 16;
  const whole = Math.floor(n / d); n %= d;
  while (n && n % 2 === 0) { n /= 2; d /= 2; }
  return n ? `${whole ? whole + '-' : ''}${n}/${d}` : String(whole);
}
const length = mm => `${mm} mm (${toInch(mm)} in)`;
const volume = ml => ml ? `${ml.toLocaleString('en-US')} ml (${Math.round(ml / 29.574)} fl oz)` : '';

const card = p => `<li><a class="card" href="product.html#${p.code}" data-glaze="${p.glaze}">
  <img src="${p.photo}" alt="" width="900" height="900" loading="lazy">
  <h3>${p.name}</h3><p class="num">${p.code}<br>${p.w} × ${p.h} mm</p></a></li>`;

// Phone menu
if ($('.menu')) {
  const btn = $('.menu'), nav = $('#nav'), head = $('.head');
  const set = open => { nav.classList.toggle('show', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => set(!nav.classList.contains('show')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  head.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('show')) { set(false); btn.focus(); } });
  head.addEventListener('focusout', e => { if (e.relatedTarget && !head.contains(e.relatedTarget)) set(false); });
}

// Home: glaze choice and enquiry form
if ($('.hero')) {
  const home = $('.home'), see = $('#see');
  const show = v => {
    home.dataset.glaze = v;
    $$('.stage img').forEach(i => { const on = i.dataset.for === v; i.classList.toggle('on', on); i.setAttribute('aria-hidden', !on); });
    see.textContent = `See the ${v.toLowerCase()} glaze pieces`;
    see.href = `catalog.html?glaze=${v}`;
  };
  $('.pick').addEventListener('change', e => show(e.target.value));
  addEventListener('pageshow', () => show($('.pick input:checked').value)); // browsers restore the choice on Back

  const form = $('#enquiry');
  const item = PRODUCTS.find(p => p.code === new URLSearchParams(location.search).get('item'));
  if (item) $('#f-message').value = `${item.code}, ${item.name}\nCartons: `;
  form.addEventListener('submit', e => { e.preventDefault(); $('.said', form).textContent = 'Demo only: this form does not send.'; });
}

// Catalog: filters. The address keeps the choice, so links from the home page and the Back button both work.
if ($('#filters')) {
  const form = $('#filters'), q = $('#q'), keys = ['type', 'glaze'], asked = new URLSearchParams(location.search);
  for (const key of keys) {
    $(`[data-key="${key}"]`).insertAdjacentHTML('beforeend', unique(key).map(v =>
      `<label class="opt"><input type="checkbox" name="${key}" value="${v}" ${asked.getAll(key).includes(v) ? 'checked' : ''}><span class="t">${v}</span><span class="n num"></span></label>`).join(''));
  }
  q.value = asked.get('q') || '';
  const passes = (p, skip) => {
    const word = plain(q.value);
    return keys.every(k => {
      const on = $$(`input[name="${k}"]:checked`).map(i => i.value);
      return k === skip || !on.length || on.includes(p[k]);
    }) && (plain(p.code).includes(word) || plain(p.name).includes(word));
  };
  const update = () => {
    const list = PRODUCTS.filter(p => passes(p));
    const used = $$('input:checked', form).length;
    $('#grid').innerHTML = list.map(card).join('');
    $('#count').textContent = `${list.length} of ${PRODUCTS.length} products`;
    $('#none').hidden = list.length > 0;
    $('#clear').hidden = !list.length || !(used || q.value);
    $('.open', form).textContent = used ? `Filters (${used})` : 'Filters';
    // the number beside each option is what ticking it would give, with the other filters kept
    $$('.opt', form).forEach(o => { const i = $('input', o); $('.n', o).textContent = PRODUCTS.filter(p => p[i.name] === i.value && passes(p, i.name)).length; });
    const now = new URLSearchParams([...new FormData(form)].filter(([, v]) => v)).toString();
    try { history.replaceState(null, '', location.pathname + (now && '?' + now) + location.hash); } catch (_) {} // a page opened as a file may refuse this
  };
  const clear = () => { q.value = ''; $$('input:checked', form).forEach(i => { i.checked = false; }); update(); q.focus(); };
  form.addEventListener('input', update);
  form.addEventListener('submit', e => e.preventDefault());
  $('#clear').addEventListener('click', clear);
  $('#clear2').addEventListener('click', clear);
  $('.open', form).addEventListener('click', e => e.target.setAttribute('aria-expanded', $('#panel').classList.toggle('show')));
  update();
}

// Product page, with the editing demo
if ($('#p-name')) {
  const demo = $('#demo'), edit = $('#edit'), note = $('#e-note'), photo = $('#p-photo'), noteText = note.textContent;
  let item, blob;
  const twoNumbers = text => { const n = (text.match(/\d+(\.\d+)?/g) || []).map(Number); return n.length === 2 && n.every(x => x > 0) ? n : null; };
  const setPhoto = (src, alt) => { photo.src = src; photo.alt = alt; };
  const dropBlob = () => { if (blob) URL.revokeObjectURL(blob); blob = null; };
  const say = (text, bad) => { note.textContent = text; note.classList.toggle('bad', !!bad); };
  $('#e-glaze').innerHTML = unique('glaze').map(g => `<option>${g}</option>`).join('');

  const fill = (name, glaze, size, carton) => {
    $('#p-name').textContent = name;
    document.title = `${name} | Ferrow Stoneware`;
    $('#p-glaze').textContent = glaze;
    $('.item').dataset.glaze = glaze;
    $('#p-w').textContent = size ? length(size[0]) : 'Not set';
    $('#p-h').textContent = size ? length(size[1]) : 'Not set';
    $('#p-carton').textContent = carton;
  };
  const original = () => {
    dropBlob(); edit.reset(); say(noteText);
    fill(item.name, item.glaze, [item.w, item.h], item.carton);
    setPhoto(item.photo, item.alt);
    $('#e-name').value = item.name; $('#e-glaze').value = item.glaze; $('#e-size').value = `${item.w} x ${item.h}`; $('#e-carton').value = item.carton;
  };
  const load = () => {
    const code = location.hash.slice(1).toUpperCase(), at = Math.max(0, PRODUCTS.findIndex(p => p.code === code));
    item = PRODUCTS[at];
    original();
    $('#p-code').textContent = item.code;
    $('#p-type').textContent = item.type;
    $('#p-type').href = `catalog.html?type=${encodeURIComponent(item.type)}`;
    $('#p-ml').textContent = volume(item.ml);
    $('#p-ml').parentElement.hidden = !item.ml;
    $('#p-quote').href = `index.html?item=${item.code}#enquire`;
    // same glaze first, then same type, then whatever comes next in the list
    const rest = [...PRODUCTS.slice(at + 1), ...PRODUCTS.slice(0, at)], score = p => (p.glaze === item.glaze) * 2 + (p.type === item.type);
    $('#kin').innerHTML = rest.sort((a, b) => score(b) - score(a)).slice(0, 3).map(card).join('');
  };

  demo.addEventListener('click', () => {
    edit.hidden = !edit.hidden;
    demo.setAttribute('aria-expanded', !edit.hidden);
    demo.textContent = edit.hidden ? 'Show how your team would edit this page' : 'Close the demo and restore the page';
    if (edit.hidden) original(); else $('#e-name').focus();
  });
  edit.addEventListener('submit', e => e.preventDefault());
  edit.addEventListener('input', e => {
    if (e.target.type === 'file') return;
    const size = twoNumbers($('#e-size').value);
    fill($('#e-name').value.trim() || 'Untitled product', $('#e-glaze').value, size, $('#e-carton').value.trim() || 'Not set');
    say(size ? noteText : 'Write the size as two numbers, for example 270 x 22.', !size);
  });
  $('#e-photo').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file), test = new Image();
    test.onload = () => { dropBlob(); blob = url; setPhoto(url, $('#p-name').textContent); say(noteText); };
    test.onerror = () => { URL.revokeObjectURL(url); e.target.value = ''; say('That file is not a picture. Choose a JPG, PNG or WebP.', true); };
    test.src = url;
  });
  addEventListener('hashchange', () => {
    if (location.hash === '#main') return; // the skip link
    load(); scrollTo(0, 0); $('#p-name').focus({ preventScroll: true });
  });
  load();
}
