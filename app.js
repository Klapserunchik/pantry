'use strict';

const $ = selector => document.querySelector(selector);
const main = $('main');
const dialog = $('dialog');
const storeKey = 'pantry.v1';
const icons = {
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z"/>',
  pan: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  collection: '<rect x="3" y="8" width="18" height="13" rx="4"/><path d="M8 8V6a4 4 0 0 1 8 0v2M3 13h18m-5 0v2"/>',
  journal: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  moon: '<path d="M20.8 14a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  shuffle: '<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  heart: '<path d="M12 21 4 13C-2 6 7 0 12 7c5-7 14-1 8 6Z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  done: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  stars: '<path d="M9 5q0 8 7 9-7 1-7 8-1-7-7-8 6-1 7-9ZM18 2q0 4 4 5-4 0-4 5 0-5-4-5 4-1 4-5Z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back: '<path d="M3 5v6h6M3 11a9 9 0 1 1 1 7"/>',
  pencil: '<path d="m4 16 13-13 4 4L8 20l-5 1zm10-10 4 4"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>'
};
function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}
const views = { home: 'Сегодня', pan: 'Мой проект', collection: 'Коллекция', calendar: 'Календарь', journal: 'Журнал' };
const categories = ['Румяна','Для губ','Пудра','Сыворотка','Помада','Крем','Тени','Тушь','Аромат','Уход','Другое'];
const goals = { count: 'Использовать заданное число раз', finish: 'Закончить средство', hit: 'Дойти до донышка (hit pan)', shelf: 'Оставить в коллекции без цели' };
const dateKey = date => [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n => String(n).padStart(2,'0')).join('-');
const today = () => dateKey(new Date());
// Индекс совпадает с getDay() по местному времени, начиная с воскресенья.
const weekdayFlowers = [
  ['lily','Лилия'],
  ['black','Чёрный подсолнух','white','Белый подсолнух'],
  ['dahlia','Георгин'],
  ['burgundy','Бордовый подсолнух','red','Красный подсолнух'],
  ['peony','Пион'],
  ['ranunculus','Ранункулюс'],
  ['rose','Кустовая роза']
];
function flower(type, name) {
  return `<span class="flower ${type}" title="${name}" aria-hidden="true"></span>`;
}
function weekdayBloom(day) {
  const [type, name, darkType, darkName] = weekdayFlowers[day];
  return data.dark && darkType ? [darkType,darkName] : [type,name];
}
function dayFlower(date) {
  const day = date.getDay();
  const [type,name] = weekdayBloom(day);
  if (!weekdayFlowers[day][2]) return flower(type,name);
  return `<span class="flower ${type}" data-sunflower="${day}" title="${name}" aria-hidden="true"></span>`;
}
const formatDate = (date, options = {day:'numeric', month:'long'}) => new Date(date).toLocaleDateString('ru-RU',options);
const escapeHTML = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const uid = () => crypto.randomUUID();
function sample() {
  const items = [
    ['Rare Beauty','Soft Pinch Liquid Blush',0,18,30,2990],
    ['Rhode','Peptide Lip Treatment',1,12,25,2200],
    ['Charlotte Tilbury','Cheek to Chic',0,8,20,4680],
    ['The Ordinary','Hyaluronic Acid 2% + B5',3,22,30,1490],
    ['Dior','Rouge Dior',4,4,15,3950],
    ['Fresh','Hydrating Face Cream',5,20,20,2650]
  ];
  const products = items.map(([brand,name,category,uses,target,price],art) => {
    const logs = Array.from({length:uses}, (_,index) => {
      const date = new Date();
      date.setDate(date.getDate() - (uses-index) - (art % 3));
      return {id:uid(), time:date.getTime(), type:'use'};
    });
    return {id:uid(), brand,name,category:categories[category],art,logs,goal:'count',target,price,favorite:art===0,demo:true};
  });
  return {user:'Карина',dark:false,products,picks:[],day:''};
}
let saved = localStorage.getItem(storeKey);
let data = saved ? JSON.parse(saved) : sample();
let view, filter = 'all', query = '', toastTimer, undo;
let calendarDate = new Date();
let calendarSelected = today();
const uses = p => p.logs.filter(entry => entry.type === 'use').length;
const progress = p => p.logs.findLast(entry => entry.type === 'progress' && (entry.goal || p.goal) === p.goal)?.value ?? 0;
const done = p => p.goal === 'count' ? uses(p) >= p.target : p.goal !== 'shelf' && progress(p) === 100;
const active = p => p.goal !== 'shelf' && !done(p);
const percent = p => p.goal === 'count' ? Math.min(done(p) ? 100 : 99, Math.round(100*uses(p)/p.target)) : progress(p);
const product = id => data.products.find(p => p.id === id);
function weekStart() {
  const date = new Date();
  date.setHours(0,0,0,0);
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  return date;
}
function weekEntries() {
  const start = weekStart().getTime();
  return data.products.flatMap(p => p.logs.map(entry => ({p,entry}))).filter(({entry}) => entry.time >= start);
}
function weekChart(entries) {
  const start = weekStart();
  const labels = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  const counts = labels.map((_, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    const key = dateKey(date);
    return entries.filter(({entry}) => entry.type === 'use' && dateKey(new Date(entry.time)) === key).length;
  });
  const max = Math.max(1, ...counts);
  return labels.map((label,index) => `<div class="chart-day"><div class="chart-bar"><span style="height:${Math.max(8, Math.round(counts[index] / max * 100))}%" aria-label="${label}: ${counts[index]} отметок"></span></div><small>${label}</small></div>`).join('');
}
function weeklyReview() {
  const entries = weekEntries();
  const usesThisWeek = entries.filter(({entry}) => entry.type === 'use').length;
  const usedProducts = new Set(entries.filter(({entry}) => entry.type === 'use').map(({p}) => p.id)).size;
  const finished = data.products.filter(done).sort((a,b) => Math.max(...b.logs.map(entry => entry.time),0) - Math.max(...a.logs.map(entry => entry.time),0));
  const nearFinish = data.products.filter(active).sort((a,b) => percent(b) - percent(a))[0];
  const finishedLine = finished.length ? `<div class="review-finish"><span class="mini-check">${icon('done')}</span><span><b>${escapeHTML(finished[0].name)}</b><small>цель достигнута</small></span><strong>100%</strong></div>` : `<div class="review-finish"><span class="mini-check soft">${icon('stars')}</span><span><b>Первый empty уже близко</b><small>продолжай в своём темпе</small></span></div>`;
  return `<section class="weekly-review">
    <div class="heading"><div><p class="section-overline">ритм без давления</p><h2>Эта неделя ${icon('stars')}</h2></div><span class="week-range">${formatDate(weekStart(),{day:'numeric',month:'short'})} — сегодня</span></div>
    <div class="review-grid">
      <article class="review-chart"><div class="review-card-head"><div><span class="review-label">активность</span><strong>${usesThisWeek}</strong><small>использований за 7 дней</small></div><span class="review-percent">${usedProducts} средства</span></div><div class="chart" role="img" aria-label="Использования по дням">${weekChart(entries)}</div></article>
      <article class="review-note"><span class="review-label">маленькая победа</span>${finishedLine}<div class="review-divider"></div><span class="review-label">следующий фокус</span><p>${nearFinish ? `<b>${escapeHTML(nearFinish.name)}</b> уже на ${percent(nearFinish)}%` : 'Добавь первое средство в проект'}</p><a href="#pan">Открыть мой проект ${icon('right')}</a></article>
    </div>
  </section>`;
}

function notify(message, action) {
  clearTimeout(toastTimer);
  undo = action;
  const box = $('#toast');
  box.innerHTML = escapeHTML(message) + (action ? '<button data-action="undo">Отменить</button>' : '');
  box.classList.add('visible');
  toastTimer = setTimeout(clearToast, action ? 6000 : 2800);
}
function clearToast() {
  $('#toast').classList.remove('visible');
  undo = null;
}
function persist() {
  const previous = localStorage.getItem(storeKey);
  try {
    if (previous !== saved) throw new Error('conflict');
    const next = JSON.stringify(data);
    localStorage.setItem(storeKey, next);
    saved = next;
    return true;
  } catch (error) {
    saved = previous;
    data = saved ? JSON.parse(saved) : sample();
    const reason = error.message === 'conflict' ? 'Данные обновились в другой вкладке. Повтори действие.' : 'Недостаточно места в браузере. Попробуй сохранить без фото.';
    if (dialog.open && $('#error')) $('#error').textContent = reason;
    else {
      dialog.close();
      notify(reason);
    }
    render();
    return false;
  }
}
function save(message, action) {
  if (!persist()) return;
  dialog.close();
  clearToast();
  render();
  if (message) notify(message,action);
}

function selectToday(shuffle = false) {
  const pool = data.products.filter(active);
  const previous = data.picks.filter(id => pool.some(p => p.id === id));
  const newDay = data.day !== today();
  if (shuffle || (newDay && data.day)) {
    for (let i=pool.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]] = [pool[j],pool[i]];
    }
    if (pool.length>3 && pool.slice(0,3).every(p => previous.includes(p.id))) pool.reverse();
    else if (pool.length>1 && pool[0].id===previous[0]) pool.push(pool.shift());
  }
  const order = shuffle || newDay ? [] : previous;
  data.picks = [...new Set([...order,...pool.map(p => p.id)])].slice(0,3);
  data.day = today();
}
function photo(p) {
  if (p.photo) return `<img class="photo" src="${escapeHTML(p.photo)}" alt="">`;
  if (p.art == null) return `<span class="photo initial">${escapeHTML(p.name[0])}</span>`;
  return `<span class="photo sprite" style="background-position:${p.art%3*50}% ${p.art<3?0:100}%"></span>`;
}
function thread(p) {
  const value = percent(p);
  return `<span class="thread ${value>=80?'full':value===0?'start':''}" style="--amount:${value}%"
      role="progressbar" aria-label="Прогресс — ${escapeHTML(p.name)}" aria-valuenow="${value}">
    <span class="chain" aria-hidden="true"><span class="hook"></span></span>
  </span>`;
}
function meter(p) {
  if (p.goal==='shelf') return `<div class="meter">Использований · ${uses(p)}</div>`;
  const label = p.goal==='count' ? `${uses(p)} из ${p.target} раз` : (p.goal==='hit' ? 'До донышка' : 'Израсходовано');
  return `<div class="meter"><div>${label}<b>${percent(p)}%</b></div>${thread(p)}</div>`;
}

// Each stroke draws out yarn, pulls the loop tight, then starts the next stitch.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function stitchThreads(root,previous=new Map()) {
  if (reducedMotion.matches) return;
  root.querySelectorAll('.thread').forEach((track,index)=>{
    const from = previous.get(track.closest('.card')?.dataset.id) ?? 0;
    const to = Number(track.getAttribute('aria-valuenow'));
    if (from===to) return;
    const chain = track.querySelector('.chain');
    const loops = Math.min(7,Math.max(2,Math.ceil(Math.abs(to-from)/13)));
    const duration = 430+loops*139;
    const delay = from ? 0 : 80+Math.min(index,3)*65;
    const frames = [{width:from+'%',easing:'ease-in-out'}];
    for (let i=1;i<=loops;i++) {
      const current = from+(to-from)*i/loops;
      const slack = (to-from)/loops*.07;
      frames.push({offset:(i-.28)/loops,width:(current-slack)+'%',easing:'ease-out'},
                  {offset:i/loops,width:current+'%',easing:'ease-in-out'});
    }
    chain.style.setProperty('--loops',loops);
    chain.style.setProperty('--pace',duration/loops+'ms');
    chain.style.setProperty('--wait',delay+'ms');
    chain.classList.add('stitching');
    chain.animate(frames,{duration,delay,fill:'backwards'});
    // Turn the handle above the finished stitches before it reaches the edge.
    if ((from>=80)!==(to>=80)) {
      const turn = Math.max(0,Math.min(1,(72-from)/(to-from)));
      const right = {transform:'scaleX(1)'};
      const left = {transform:'scaleX(-1)'};
      const lift = {transform:'translateY(-2px) scaleX(.15)'};
      chain.querySelector('.hook').animate(to>=80?[right,lift,left]:[left,lift,right],{
        delay:delay+Math.max(0,turn*duration-130),duration:220,fill:'backwards',easing:'ease-in-out'
      });
    }
  });
}
function card(p) {
  const logged = p.logs.some(entry => entry.type==='use' && dateKey(new Date(entry.time))===today());
  const label = done(p) ? 'Цель достигнута' : logged ? 'Ещё раз' : 'Отметить использование';
  return `<article data-id="${p.id}" class="card tone${(p.art??categories.indexOf(p.category))%3}">
    <button class="details" data-action="detail">
      <span class="visual"><span class="category">${p.category}</span>${photo(p)}</span>
      <span class="brand">${escapeHTML(p.brand || 'Моя коллекция')}</span>
      <span class="name">${escapeHTML(p.name)}</span>
    </button>
    <button class="heart" data-action="favorite" aria-label="В избранное" aria-pressed="${p.favorite===true}">${icon('heart')}</button>
    ${meter(p)}
    <button class="pill log ${logged?'logged':''}" data-action="${done(p)?'detail':'use'}">${icon(done(p)||logged?'check':'plus')}${label}</button>
  </article>`;
}
const add = `<button class="pill primary" data-action="add">${icon('plus')}Добавить</button>`;
function grid(list) {
  return list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<p class="empty">Здесь пока нет средств.</p>';
}
function metric(symbol, value, label) {
  return `<div class="metric"><i>${icon(symbol)}</i><div><strong>${value}</strong><span>${label}</span></div></div>`;
}
function home() {
  const list = data.products;
  const logged = list.flatMap(p => p.logs).filter(e => e.type==='use' && dateKey(new Date(e.time))===today()).length;
  const date = formatDate(Date.now(),{weekday:'long',day:'numeric',month:'long'}).replace(/^./,letter=>letter.toUpperCase());
  const picks = data.picks.map(product).filter(p=>p && active(p));
  return `<section class="hero">
    <span class="hero-knit" aria-hidden="true"></span>
    <div class="date">${icon('calendar')}${date}</div>
    <h1>Привет, ${escapeHTML(data.user)}!&nbsp;<span class="yarn love" aria-hidden="true"></span></h1>
    <div class="metrics">${metric('collection',list.filter(active).length,'В проекте')}${metric('stars',logged,'Отметок сегодня')}${metric('done',list.filter(done).length,'Целей достигнуто')}</div>
    <span class="applique pouch-patch" aria-hidden="true"><img class="pouch" src="knit-pouch.webp?v=yarn2" fetchpriority="high" alt=""></span>
  </section>
  <section><div class="heading"><h2>Выбор на сегодня&nbsp;${dayFlower(new Date())}</h2><div class="actions">
    ${picks.length>1?`<button class="pill" data-action="shuffle">${icon('shuffle')}Перемешать</button>`:''}${add}
  </div></div>
  ${picks.length ? grid(picks) : '<p class="empty">Добавь средство с целью или выбери его в <a href="#collection">коллекции</a>.</p>'}</section>
  <div class="heading"><h2>Последние отметки</h2><a href="#journal">Весь журнал ${icon('right')}</a></div>${historyList(list,3)}${weeklyReview()}`;
}

function entryLabel(entry) {
  if (entry.type==='use') return 'Использование';
  const goal = entry.goal==='hit' ? 'До донышка' : 'Израсходовано';
  return `${goal} · ${entry.value}%`;
}
function historyList(products,limit) {
  return historyMarkup(products.flatMap(p => p.logs.map(entry=>({p,entry}))),limit);
}
const entryTime = new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit'});
const entryDateTime = new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
function historyMarkup(entries,limit,grouped=false) {
  const format = grouped ? entryTime : entryDateTime;
  entries = entries.sort((a,b)=>b.entry.time-a.entry.time).slice(0,limit);
  if (!entries.length) return '<p class="empty">Отметки об использовании появятся здесь.</p>';
  return `<div class="history">${entries.map(({p,entry})=>`<div class="entry" data-id="${p.id}">
    <button data-action="detail">${grouped?`<span class="swatch fabric">${photo(p)}</span>`:photo(p)}<span>${escapeHTML(p.name)}<small>${entryLabel(entry)}</small></span></button>
    <time datetime="${new Date(entry.time).toISOString()}">${format.format(entry.time)}</time>
    <button class="circle" title="Отменить запись" aria-label="Отменить запись" data-action="removeEntry" data-entry="${entry.id}">${icon('back')}</button>
  </div>`).join('')}</div>`;
}
function allEntries() {
  return data.products.flatMap(p => p.logs.map(entry=>({p,entry})));
}
function groupByDay(entries) {
  const days = new Map();
  for (const item of entries) {
    const key = dateKey(new Date(item.entry.time));
    if (!days.has(key)) days.set(key,[]);
    days.get(key).push(item);
  }
  return days;
}
const pluralRules = new Intl.PluralRules('ru');
function plural(count,one,few,many) {
  return ({one,few})[pluralRules.select(count)] || many;
}
const useLabel = n => plural(n,'использование','использования','использований');
const recordLabel = n => plural(n,'запись','записи','записей');
const capitalize = text => text.replace(/^./,letter=>letter.toUpperCase());
function sectionBanner(section,content) {
  return `<div class="hero section-banner">
    <span class="hero-knit" aria-hidden="true"></span>
    <h1>${views[section]}</h1>
    ${content}
    <span class="applique section-patch" aria-hidden="true"><span class="section-art"></span></span>
  </div>`;
}
function journalView() {
  const days = groupByDay(allEntries());
  const year = new Date().getFullYear();
  const sections = [...days.keys()].sort().reverse().map(key=>{
    const entries = days.get(key);
    const date = formatDate(entries[0].entry.time,{weekday:'long',day:'numeric',month:'long',year:key.startsWith(year+'-')?undefined:'numeric'});
    return `<article class="journal-day">
      <div class="fabric day-heading">${dayFlower(new Date(entries[0].entry.time))}
        <h2><time datetime="${key}">${capitalize(date)}</time></h2>
        <span class="day-total">${entries.length} ${recordLabel(entries.length)}</span>
      </div>
      ${historyMarkup(entries,undefined,true)}
    </article>`;
  });
  return `<section class="journal-page">
    ${sectionBanner('journal',`<a class="pill" href="#calendar">${icon('calendar')}Календарь ${icon('right')}</a>`)}
    ${sections.join('') || '<p class="empty fabric">Здесь появятся отметки об использовании и прогрессе.</p>'}
  </section>`;
}
function calendarView() {
  const month = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
  const monthId = dateKey(month).slice(0,7);
  const monthEntries = allEntries().filter(({entry}) => dateKey(new Date(entry.time)).startsWith(monthId));
  const days = groupByDay(monthEntries);
  const useEntries = monthEntries.filter(({entry}) => entry.type === 'use');
  const activeDays = new Set(useEntries.map(({entry}) => dateKey(new Date(entry.time)))).size;
  const usedProducts = new Set(useEntries.map(({p}) => p.id)).size;
  const selected = days.get(calendarSelected) || [];
  const daysInMonth = new Date(month.getFullYear(), month.getMonth()+1, 0).getDate();
  const leading = (month.getDay() || 7) - 1;
  const cells = [];
  for (let i=0; i<leading; i++) cells.push('<span aria-hidden="true"></span>');
  for (let day=1; day<=daysInMonth; day++) {
    const date = `${monthId}-${String(day).padStart(2,'0')}`;
    const count = days.get(date)?.length || 0;
    const label = formatDate(date+'T12:00:00');
    cells.push(`<button class="calendar-day ${count?'has-entries':''}" data-action="calendar-day" data-day="${date}"
      ${date===today()?'aria-current="date"':''} aria-label="${label}, ${count} ${recordLabel(count)}" aria-pressed="${date===calendarSelected}">
      <span>${day}</span>${count?`<i>${count}</i>`:''}</button>`);
  }
  const title = capitalize(formatDate(month,{month:'long'}))+' '+month.getFullYear();
  const selectedDate = new Date(calendarSelected+'T12:00:00');
  const selectedTitle = capitalize(formatDate(selectedDate,{weekday:'long',day:'numeric',month:'long'}));
  const stats = `<div class="metrics" role="group" aria-label="${title}">
    ${metric('stars',useEntries.length,useLabel(useEntries.length))}
    ${metric('calendar',activeDays,plural(activeDays,'активный день','активных дня','активных дней'))}
    ${metric('collection',usedProducts,plural(usedProducts,'средство','средства','средств'))}
  </div>`;
  return `<section class="calendar-page">
    ${sectionBanner('calendar',stats)}
    <div class="calendar-layout">
      <article class="calendar-shell fabric">
        <div class="calendar-controls">
          <button class="circle" data-action="calendar-prev" aria-label="Предыдущий месяц">${icon('chevronLeft')}</button>
          <h2 aria-live="polite">${title}</h2>
          <button class="circle" data-action="calendar-next" aria-label="Следующий месяц">${icon('chevronRight')}</button>
          <button class="pill" data-action="calendar-today">Сегодня</button>
        </div>
        <div class="weekdays">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(day=>`<span>${day}</span>`).join('')}</div>
        <div class="calendar-grid">${cells.join('')}</div>
      </article>
      <aside class="day-panel" aria-live="polite">
        <div class="fabric day-heading">
          ${dayFlower(selectedDate)}<h2>${selectedTitle}</h2>
        </div>
        ${selected.length ? historyMarkup(selected,undefined,true) : `<div class="empty">
          <span class="yarn love" aria-hidden="true"></span>
          <h3>В этот день нет записей</h3>
          <p>Число в кружке показывает, сколько записей сделано за день.</p>
        </div>`}
        <a href="#journal">Весь журнал ${icon('right')}</a>
      </aside>
    </div>
  </section>`;
}
function libraryGroups() {
  const term = query.trim().toLowerCase();
  const matches = term ? data.products.filter(p=>[p.brand,p.name,p.category].join(' ').toLowerCase().includes(term)) : data.products;
  return view==='pan' ? {
    all: {label:'В работе', items:matches.filter(active)},
    done: {label:'Достигнутые цели', items:matches.filter(done)}
  } : {
    all: {label:'Все', items:matches},
    favorite: {label:'Избранное', items:matches.filter(p=>p.favorite)},
    shelf: {label:'Без цели', items:matches.filter(p=>p.goal==='shelf')}
  };
}
function libraryResults(items) {
  if (items.length) return grid(items);
  const empty = {
    all: view==='pan' ? 'Пока нет средств в работе. Добавь средство и задай для него цель.' : 'Добавь первое средство в коллекцию.',
    done: 'Здесь появятся средства, по которым ты достигнешь цели.',
    favorite: 'Нажми на сердечко на карточке, чтобы добавить средство в избранное.',
    shelf: 'Здесь будут средства с целью «Оставить в коллекции без цели».'
  };
  return `<div class="empty fabric">
    ${filter==='favorite' ? '<span class="yarn love" aria-hidden="true"></span>' : flower('chrysanthemum','Хризантема')}
    ${query.trim() ? 'В этом разделе ничего не найдено.<button class="text" data-action="clear-search">Очистить поиск</button>' : empty[filter]}
  </div>`;
}
function library() {
  const groups = libraryGroups();
  return `<section class="library-page ${view}-page">
    ${sectionBanner(view,add)}
    <div class="filters">
      <div class="actions" role="group" aria-label="Фильтры">
        ${Object.entries(groups).map(([key,{label,items}])=>`
          <button class="pill fabric ${filter===key?'primary':''}" data-action="filter" data-filter="${key}" aria-pressed="${filter===key}">
            ${label}<span class="filter-count">${items.length}</span>
          </button>`).join('')}
      </div>
      <label class="library-search">${icon('search')}
        <input id="search" type="search" placeholder="Название, бренд или категория" aria-label="Поиск" value="${escapeHTML(query)}">
      </label>
    </div>
    <div id="results">${libraryResults(groups[filter].items)}</div>
  </section>`;
}
function updateLibrarySearch(value) {
  query = value;
  const groups = libraryGroups();
  for (const [key,group] of Object.entries(groups)) {
    $(`[data-filter="${key}"] .filter-count`).textContent = group.items.length;
  }
  $('#results').innerHTML = libraryResults(groups[filter].items);
}
function applyTheme() {
  document.documentElement.classList.toggle('dark',data.dark);
  $('meta[name="theme-color"]').content = data.dark?'#241c20':'#fcf8f4';
  $('#theme').innerHTML = icon(data.dark?'sun':'moon');
  $('#theme').ariaLabel = data.dark?'Светлая тема':'Тёмная тема';
}

function switchPalette() {
  data.dark = !data.dark;
  if (!persist()) return;
  applyTheme();
  // Keep the current cards, calendar selection and scroll position intact.
  for (const bloom of main.querySelectorAll('[data-sunflower]')) {
    const [type,name] = weekdayBloom(bloom.dataset.sunflower);
    bloom.className = 'flower '+type;
    bloom.title = name;
  }
}

// Each pair of valleys is joined by a rounded petal. Matching curves in
// every frame let the browser interpolate the entire outline smoothly.
function bloomPath(x, y, radius, valley, turn) {
  const half = Math.PI / 8;
  const point = (angle, along, across=0) => {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return `${(x+radius*(along*cos-across*sin)).toFixed(2)} ${(y+radius*(along*sin+across*cos)).toFixed(2)}`;
  };
  const length = (4-valley*Math.cos(half))/3;
  let path = 'M'+point(turn-half,valley);
  for (let i=0; i<8; i++) {
    const angle = turn+i*2*half;
    path += ` C${point(angle,length,-.48)} ${point(angle,length,.48)} ${point(angle+half,valley)}`;
  }
  return `path("${path} Z")`;
}

let themeTransition, fadeTimer, toggleAgain = false;
function toggleTheme() {
  if (themeTransition) {
    toggleAgain = !toggleAgain;
    return;
  }
  if (reducedMotion.matches) return switchPalette();
  const root = document.documentElement;
  const x = innerWidth/2, y = innerHeight/2;
  const direction = data.dark ? -1 : 1;
  const diagonal = Math.hypot(x,y);
  root.style.setProperty('--bud',bloomPath(x,y,0,.7,-.22*direction));
  root.style.setProperty('--flower',bloomPath(x,y,Math.min(x,y)*.84,.46,-.08*direction));
  root.style.setProperty('--open',bloomPath(x,y,diagonal*1.45,.76,.09*direction));
  const cleanup = () => {
    root.classList.remove('blooming','theme-fade');
    for (const name of ['--bud','--flower','--open']) root.style.removeProperty(name);
  };
  if (!document.startViewTransition) {
    root.classList.add('theme-fade');
    switchPalette();
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(cleanup,1000);
    return;
  }
  root.classList.add('blooming');
  const transition = document.startViewTransition(switchPalette);
  themeTransition = transition;
  transition.ready.catch(()=>{}); // The browser may skip capture on resize.
  transition.finished.finally(()=>{
    themeTransition = null;
    cleanup();
    if (toggleAgain) {
      toggleAgain = false;
      toggleTheme();
    }
  });
}

function render(entering=false) {
  const previous = new Map();
  if (!entering) {
    for (const track of main.querySelectorAll('.card .thread')) {
      previous.set(track.closest('.card').dataset.id,Number(track.getAttribute('aria-valuenow')));
    }
  }
  applyTheme();
  $('#profile').innerHTML = `<span>${escapeHTML(data.user[0])}</span>${icon('down')}`;
  $('nav').innerHTML = Object.entries(views).map(([key,title])=>`<a href="#${key}" ${key===view?'aria-current="page"':''}>${icon(key)}${title}</a>`).join('');
  if (view==='home') main.innerHTML = home();
  else if (view==='journal') main.innerHTML = journalView();
  else if (view==='calendar') main.innerHTML = calendarView();
  else main.innerHTML = library();
  stitchThreads(main,previous);
}
function navigate() {
  dialog.close();
  const hash = location.hash.slice(1);
  view = Object.hasOwn(views,hash) ? hash : 'home';
  filter='all';
  query='';
  render(true);
  main.animate?.([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}], {duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:350});
  window.scrollTo(0,0);
}
function show(title, content, id='') {
  clearToast();
  dialog.dataset.id=id;
  dialog.innerHTML = `<button class="circle close" aria-label="Закрыть" data-action="close">${icon('close')}</button>
    <h2 id="title">${escapeHTML(title)}</h2>${content}<div id="error" role="alert"></div>`;
  dialog.showModal();
  stitchThreads(dialog);
  dialog.scrollTop = 0;
}
function detail(p) {
  const count = uses(p);
  const cost = p.price && count ? (p.price/count).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽ за раз' : '';
  const manual = ['finish','hit'].includes(p.goal);
  show(p.name,`<div class="summary">${photo(p)}<div>${p.brand ? escapeHTML(p.brand)+' · ' : ''}${p.category}<p>Использований · ${count}</p>${cost}</div></div>
    <strong>${done(p)?'Цель достигнута':goals[p.goal]}</strong>
    ${p.goal==='shelf'?'':meter(p)}
    ${manual?`<form id="progressForm"><label>Прогресс к цели, %<input type="number" name="value" min="0" max="100" required value="${progress(p)}"></label>
      <button class="pill">Сохранить прогресс</button></form>`:''}
    <div class="stack">
      ${done(p)?'':`<button class="pill primary" data-action="use">${icon('plus')}Отметить использование</button>`}
      ${manual && !done(p)?`<button class="pill" data-action="finish">${p.goal==='hit'?'Вижу донышко':'Средство закончилось'}</button>`:''}
      <button class="pill" data-action="edit">${icon('pencil')}Изменить средство и цель</button>
    </div>
    ${p.logs.length?'<h3>Последние записи</h3>'+historyList([p],4):''}
    <button class="text" data-action="delete">Удалить из коллекции</button>`,p.id);
}
function settings() {
  show('Мой профиль',`<form id="settings">
    <label>Имя<input name="user" value="${escapeHTML(data.user)}" required maxlength="24" pattern=".*\\S.*"></label>
    <button class="pill primary">Сохранить</button>
    </form>
    <p>Коллекция, фотографии и журнал хранятся только в этом браузере.</p>
    ${data.products.some(p=>p.demo)?'<button class="text" data-action="clearDemo">Убрать демонстрационные средства</button>':''}`);
}
function editor(p) {
  const options = (list,current) => Object.entries(list).map(([key,name])=>`<option value="${key}" ${key===current?'selected':''}>${name}</option>`).join('');
  const goal = p?.goal || 'count';
  show(p?'Изменить средство':'Добавить средство',`<form id="editor">
    <label>Название<input autofocus name="name" maxlength="65" required pattern=".*\\S.*" placeholder="Например, Soft Pinch" value="${escapeHTML(p?.name||'')}"></label>
    <div class="pair">
      <label>Бренд<input name="brand" maxlength="45" value="${escapeHTML(p?.brand||'')}"></label>
      <label>Категория<select name="category">${options(Object.fromEntries(categories.map(c=>[c,c])),p?.category)}</select></label>
    </div>
    <label>Цель<select name="goal">${options(goals,goal)}</select></label>
    <div class="pair">
      <label id="target" ${goal==='count'?'':'hidden'}>Всего применений<input type="number" min="1" max="99999" required name="target" value="${p?.target||10}" ${goal==='count'?'':'disabled'}></label>
      <label>Цена, ₽<input type="number" min="0" step="0.01" max="9999999" name="price" value="${p?.price||''}"></label>
    </div>
    <label>Фото средства<input type="file" name="photo" accept="image/*"></label>
    ${p?.photo?'<label class="checkbox"><input type="checkbox" name="clearPhoto"> Убрать фото</label>':''}
    <button class="pill primary">${p?'Сохранить':'Добавить средство'}</button>
  </form>`,p?.id);
}
async function resizePhoto(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1,560/Math.max(image.width,image.height));
  const canvas = document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.width*scale));
  canvas.height=Math.max(1,Math.round(image.height*scale));
  const context = canvas.getContext('2d');
  context.fillStyle='#fffaf7';
  context.fillRect(0,0,canvas.width,canvas.height);
  context.drawImage(image,0,0,canvas.width,canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg',0.8);
}
function record(p,type,value) {
  const entry = {id:uid(),time:Date.now(),type,value,goal:p.goal};
  p.logs.push(entry);
  const picks = data.picks;
  selectToday();
  save(done(p)?'Цель достигнута!':type==='use'?'Использование отмечено':'Прогресс сохранён',()=>{
    p.logs = p.logs.filter(log=>log.id!==entry.id);
    data.picks=picks;
    save('Отметка отменена');
  });
  const log = main.querySelector(`[data-id="${p.id}"] .log`);
  if (!reducedMotion.matches) log?.animate([{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:250});
  if (!log && done(p) && undo) {
    const toast = $('#toast');
    toast.insertAdjacentHTML('beforeend',thread(p));
    stitchThreads(toast);
  }
}
document.addEventListener('submit',async event=>{
  event.preventDefault();
  const form = event.target;
  const values = new FormData(form);
  const p = product(dialog.dataset.id);
  if(form.id==='settings') {
    data.user=values.get('user').trim();
    return save('Имя сохранено');
  }
  if(form.id==='progressForm') return record(p,'progress',Number(values.get('value')));
  if(form.id!=='editor') return;
  const file = values.get('photo');
  let photo = values.has('clearPhoto')?null:p?.photo;
  if(file.size) {
    form.querySelector('button').disabled = true;
    try {
      photo = await resizePhoto(file);
    } catch {
      if(form.isConnected) $('#error').textContent='Не удалось открыть фото. Выбери другое изображение.';
      return;
    } finally {
      form.querySelector('button').disabled = false;
    }
    if(!form.isConnected || !dialog.open) return;
  }
  const item = p || {id:uid(),logs:[]};
  for (const entry of item.logs) entry.goal ??= item.goal;
  Object.assign(item,{
    name:values.get('name').trim(),brand:values.get('brand').trim(),category:values.get('category'),
    goal:values.get('goal'),price:Number(values.get('price')),target:Number(values.get('target'))||p?.target||10,
    photo,demo:false
  });
  if(!p) data.products.unshift(item);
  if(active(item)) data.picks=[item.id,...data.picks];
  selectToday();
  filter='all';
  query='';
  save(p?'Изменения сохранены':'Средство добавлено');
  if(!dialog.open && (item.goal==='shelf' || done(item))) location.hash='collection';
});
document.addEventListener('change',event=>{
  if(event.target.name==='goal') {
    const hide = event.target.value!=='count';
    $('#target').hidden=hide;
    $('#target input').disabled=hide;
  }
});
document.addEventListener('input',event=>{
  if(event.target.id==='search') updateLibrarySearch(event.target.value);
});
dialog.addEventListener('click',event=>{
  if(event.target!==dialog) return;
  const {left,right,top,bottom}=dialog.getBoundingClientRect();
  if(event.clientX<left || event.clientX>right || event.clientY<top || event.clientY>bottom) dialog.close();
});
function confirmRemoval(p) {
  show(p?'Удалить средство?':'Убрать примеры?',`<p>${p?escapeHTML(p.name):'Демонстрационные средства'} и связанные записи исчезнут из коллекции и журнала.</p>
    <div class="stack"><button class="pill primary" data-action="remove">Подтвердить</button>
    <button class="pill" data-action="close">Отмена</button></div>`,p?.id);
}
document.addEventListener('click',event=>{
  // Some browsers target the root while the view transition covers the button.
  if (themeTransition && event.target === document.documentElement) {
    const {left,right,top,bottom} = $('#theme').getBoundingClientRect();
    if (event.clientX >= left && event.clientX <= right &&
        event.clientY >= top && event.clientY <= bottom) toggleTheme();
    return;
  }
  const button = event.target.closest('[data-action]');
  if(!button) return;
  const p = product(button.closest('[data-id]')?.dataset.id);
  switch(button.dataset.action) {
    case 'theme':
      toggleTheme();
      break;
    case 'close': dialog.close(); break;
    case 'settings': settings(); break;
    case 'clearDemo': confirmRemoval(); break;
    case 'delete': confirmRemoval(p); break;
    case 'remove': {
      const {products,picks}=data;
      data.products=products.filter(item=>p?item!==p:!item.demo);
      selectToday();
      save('Коллекция обновлена',()=>{
        Object.assign(data,{products,picks});
        save('Средства восстановлены');
      });
      break;
    }
    case 'add': editor(); break;
    case 'edit': editor(p); break;
    case 'detail': detail(p); break;
    case 'clear-search':
      $('#search').value='';
      updateLibrarySearch('');
      $('#search').focus();
      break;
    case 'filter':
      filter=button.dataset.filter;
      render();
      $('[data-filter][aria-pressed=true]').focus({preventScroll:true});
      break;
    case 'calendar-prev':
      calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth()-1, 1);
      calendarSelected = `${calendarDate.getFullYear()}-${String(calendarDate.getMonth()+1).padStart(2,'0')}-01`;
      render();
      break;
    case 'calendar-next':
      calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth()+1, 1);
      calendarSelected = `${calendarDate.getFullYear()}-${String(calendarDate.getMonth()+1).padStart(2,'0')}-01`;
      render();
      break;
    case 'calendar-today':
      calendarDate = new Date();
      calendarSelected = today();
      render();
      break;
    case 'calendar-day':
      calendarSelected = button.dataset.day;
      render();
      $('.calendar-day[aria-pressed=true]').focus({preventScroll:true});
      if (matchMedia('(max-width:900px)').matches) {
        $('.day-panel').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }
      break;
    case 'shuffle':
      selectToday(true);
      save();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.card').forEach((card,i)=>card.animate([{opacity:0,transform:'translateY(12px) rotate(-2deg)'},{opacity:1,transform:'none'}],{duration:400,delay:i*65,fill:'backwards'}));
      }
      break;
    case 'favorite':
      p.favorite=!p.favorite;
      save(p.favorite?'В избранном':'Убрано из избранного');
      break;
    case 'use': record(p,'use'); break;
    case 'finish': record(p,'progress',100); break;
    case 'removeEntry': {
      const logs=p.logs;
      const picks=data.picks;
      p.logs=logs.filter(entry=>entry.id!==button.dataset.entry);
      selectToday();
      save('Запись удалена',()=>{
        p.logs=logs;
        data.picks=picks;
        save('Запись восстановлена');
      });
      break;
    }
    case 'undo': undo?.(); break;
  }
});
window.addEventListener('hashchange',navigate);
window.addEventListener('storage',event=>{
  if(event.key!==storeKey || !event.newValue || dialog.open) return;
  saved=event.newValue;
  data=JSON.parse(saved);
  clearToast();
  render();
});
navigate();
function refreshDay() {
  if(data.day!==today() && !dialog.open) {
    selectToday();
    save();
  }
}
refreshDay();
setInterval(refreshDay,60000);
