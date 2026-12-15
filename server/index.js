import express from 'express';
import pg from 'pg';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { DEMO_PEOPLE, DEMO_TASKS, DEMO_VENUES, DEMO_VIP, PARTNER_VENUES } from './seed.js';
import { PLANS, VENUE_CATS } from './plans.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 8080;
const PUBLIC_DIR = process.env.PUBLIC_DIR || path.join(__dirname, 'public');
const TZ = process.env.APP_TZ || 'Asia/Yekaterinburg';   // Тюмень, UTC+5: «сегодня» и даты в статистике
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, options: `-c timezone=${TZ}` });
const q = (text, params) => pool.query(text, params);

// Только Тюмень
const B = { minLat: 57.03, maxLat: 57.27, minLng: 65.30, maxLng: 65.80 };
const ICONS = ['heart', 'coffee', 'food', 'bar', 'home', 'shirt', 'gift', 'film', 'shop', 'sport'];
const DEMO_REPLY_MS = 3000;
const DEMO_DONE_MS = 9000;
const VISIT_BONUS = 20;           // респект паре за подтверждённый визит к партнёру
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || crypto.randomBytes(12).toString('base64url');
if (!process.env.ADMIN_TOKEN) console.log(`ADMIN_TOKEN not set, generated for this run: ${ADMIN_TOKEN}`);
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const genCode = () => Array.from({ length: 6 }, () => CODE_ABC[crypto.randomInt(CODE_ABC.length)]).join('');

// ---------- база ----------
async function waitForDb() {
  for (let i = 1; ; i++) {
    try { await q('select 1'); return; } catch (e) {
      if (i >= 30) throw e;
      console.log(`db not ready (${e.code || e.message}), retry ${i}`);
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}

async function migrate() {
  await q(`
    create table if not exists users (
      id         serial primary key,
      token      text unique,
      name       text not null,
      age        int  not null,
      gender     text not null default 'f',
      look       text not null default 'all',
      about      text not null default '',
      photo      text,
      tags       text[] not null default '{}',
      lat        double precision,
      lng        double precision,
      respect    int  not null default 0,
      is_demo    boolean not null default false,
      likes_back boolean not null default false,
      created_at timestamptz not null default now()
    );
    create table if not exists likes (
      from_id int not null references users(id) on delete cascade,
      to_id   int not null references users(id) on delete cascade,
      created_at timestamptz not null default now(),
      primary key (from_id, to_id)
    );
    create table if not exists skips (
      from_id int not null references users(id) on delete cascade,
      to_id   int not null references users(id) on delete cascade,
      primary key (from_id, to_id)
    );
    create table if not exists quests (
      id         text primary key,
      from_id    int not null references users(id) on delete cascade,
      to_id      int references users(id) on delete cascade,
      title      text not null,
      descr      text not null default '',
      reward     int  not null default 1,
      icon       text not null default 'heart',
      place      text not null default '',
      lat        double precision not null,
      lng        double precision not null,
      status     text not null default 'new',
      created_at timestamptz not null default now()
    );
    create index if not exists quests_from on quests(from_id);
    create index if not exists quests_to on quests(to_id);

    create table if not exists venues (
      id          serial primary key,
      owner_token text unique,
      name        text not null,
      category    text not null default 'food',
      descr       text not null default '',
      address     text not null default '',
      offer       text not null default '',
      contact     text not null default '',
      logo        text,
      lat         double precision not null,
      lng         double precision not null,
      plan        text not null default 'start',
      status      text not null default 'pending',
      created_at  timestamptz not null default now()
    );
    create table if not exists venue_events (
      id         bigserial primary key,
      venue_id   int not null references venues(id) on delete cascade,
      kind       text not null,
      user_id    int references users(id) on delete set null,
      created_at timestamptz not null default now()
    );
    create index if not exists venue_events_v on venue_events(venue_id, created_at);
    do $$ begin if exists(select 1 from information_schema.columns where table_name='users' and column_name='premium') then alter table users rename column premium to vip; end if; end $$;
    alter table users add column if not exists vip boolean not null default false;
    alter table venue_events add column if not exists ref text;
    create index if not exists venue_events_k on venue_events(venue_id, kind, created_at);
    alter table quests add column if not exists venue_id int references venues(id) on delete set null;
    alter table quests add column if not exists code text;
    create unique index if not exists quests_code on quests(venue_id, code) where code is not null;
  `);
  const { rows: [vc] } = await q('select count(*)::int n from venues where owner_token is null');
  if (!vc.n) {
    for (const v of DEMO_VENUES) {
      await q(`insert into venues(name,category,descr,address,offer,lat,lng,plan,status) values($1,$2,$3,$4,$5,$6,$7,$8,'active')`,
        [v.name, v.category, v.descr, v.address, v.offer, v.lat, v.lng, v.plan]);
    }
    console.log(`seeded ${DEMO_VENUES.length} demo venues`);
  }
  for (const v of PARTNER_VENUES) {
    const { rows: [has] } = await q('select 1 from venues where name=$1', [v.name]);
    if (has) continue;
    const logo = v.logo ? `data:image/jpeg;base64,${(await fs.readFile(path.join(PUBLIC_DIR, 'img', v.logo))).toString('base64')}` : null;
    const token = crypto.randomBytes(24).toString('base64url');
    await q(`insert into venues(owner_token,name,category,descr,address,offer,logo,lat,lng,plan,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'active')`,
      [token, v.name, v.category, v.descr, v.address, v.offer, logo, v.lat, v.lng, v.plan]);
    console.log(`added partner «${v.name}», cabinet key: ${token}`);
  }
  const { rows } = await q('select count(*)::int n from users where is_demo');
  if (!rows[0].n) {
    for (const p of DEMO_PEOPLE) {
      await q(`insert into users(name,age,gender,about,tags,lat,lng,is_demo,likes_back) values($1,$2,$3,$4,$5,$6,$7,true,$8)`,
        [p.name, p.age, p.gender, p.about, p.tags, p.lat, p.lng, p.likesBack]);
    }
    console.log(`seeded ${DEMO_PEOPLE.length} demo profiles`);
  }
  // пример VIP-анкет, пока VIP ни у кого не включён
  await q(`update users set vip=true where is_demo and name = any($1) and not exists(select 1 from users where vip)`, [DEMO_VIP]);
}

// ---------- проверка ввода ----------
class Bad extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
const str = (v, max, req, label) => {
  const s = String(v ?? '').trim().slice(0, max);
  if (req && !s) throw new Bad(`Заполните поле «${label}»`);
  return s;
};
const num = (v, min, max, label) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new Bad(`Неверное значение: ${label}`);
  return n;
};
const coords = (lat, lng) => [num(lat, B.minLat, B.maxLat, 'точка вне Тюмени'), num(lng, B.minLng, B.maxLng, 'точка вне Тюмени')];
const photoOf = v => {
  if (v == null || v === '') return null;
  if (typeof v !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) || v.length > 400_000) throw new Bad('Фото не подходит');
  return v;
};
const oneOf = (v, list, def) => (list.includes(v) ? v : def);
const profile = b => ({
  name: str(b.name, 24, true, 'Имя'),
  age: num(b.age, 18, 99, 'возраст (только 18+)'),
  gender: oneOf(b.gender, ['f', 'm'], 'f'),
  look: oneOf(b.look, ['all', 'f', 'm'], 'all'),
  about: str(b.about, 160),
  photo: photoOf(b.photo),
});

// ---------- приложение ----------
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '600kb' }));
const wrap = fn => (req, res, next) => fn(req, res).catch(next);

async function auth(req, res, next) {
  try {
    const t = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!t) return res.status(401).json({ error: 'Нужна регистрация' });
    const { rows } = await q('select * from users where token=$1', [t]);
    if (!rows[0]) return res.status(401).json({ error: 'Сессия не найдена' });
    req.user = rows[0];
    next();
  } catch (e) { next(e); }
}
const publicMe = u => ({ id: String(u.id), name: u.name, age: u.age, gender: u.gender, look: u.look, about: u.about, photo: u.photo, lat: u.lat, lng: u.lng, respect: u.respect, vip: u.vip });

app.get('/api/health', wrap(async (req, res) => { await q('select 1'); res.json({ ok: true }); }));

app.post('/api/register', wrap(async (req, res) => {
  const p = profile(req.body || {});
  const [lat, lng] = req.body.lat != null ? coords(req.body.lat, req.body.lng) : [57.1505 + Math.random() * 0.01, 65.536 + Math.random() * 0.012];
  const token = crypto.randomBytes(24).toString('base64url');
  await q(`insert into users(token,name,age,gender,look,about,photo,lat,lng) values($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [token, p.name, p.age, p.gender, p.look, p.about, p.photo, lat, lng]);
  res.status(201).json({ token });
}));

// ---------- бизнес-кабинет ----------
const venueIn = b => ({
  name: str(b.name, 60, true, 'Название'),
  category: oneOf(b.category, VENUE_CATS, 'food'),
  descr: str(b.descr, 300),
  address: str(b.address, 120),
  offer: str(b.offer, 140, true, 'Спецпредложение для пар'),
  contact: str(b.contact, 80, true, 'Контакт для связи'),
  logo: photoOf(b.logo),
  plan: oneOf(b.plan, Object.keys(PLANS), 'start'),
});
const publicVenue = v => ({ id: String(v.id), name: v.name, category: v.category, descr: v.descr, address: v.address, offer: v.offer, contact: v.contact, logo: v.logo, lat: v.lat, lng: v.lng, plan: v.plan, status: v.status });
async function bizAuth(req, res, next) {
  try {
    const t = req.get('x-biz-token');
    const { rows: [v] } = t ? await q('select * from venues where owner_token=$1', [t]) : { rows: [] };
    if (!v) return res.status(401).json({ error: 'Кабинет не найден' });
    req.venue = v; next();
  } catch (e) { next(e); }
}
const logEvent = (venueId, kind, userId, ref = null) => q('insert into venue_events(venue_id,kind,user_id,ref) values($1,$2,$3,$4)', [venueId, kind, userId, ref]).catch(e => console.error('event', e));
// события, которые шлёт приложение; once — считать не чаще раза в день на пользователя
const CLIENT_EVENTS = { view: false, cta: false, route: false, idea_click: false, idea_view: true, impression: true };
async function trackEvent(venueId, kind, userId) {
  const once = CLIENT_EVENTS[kind];
  await q(`insert into venue_events(venue_id,kind,user_id)
    select $1,$2,$3 where exists(select 1 from venues where id=$1 and status='active')
      and (not $4 or not exists(select 1 from venue_events where venue_id=$1 and kind=$2 and user_id=$3 and created_at::date=current_date))`,
    [venueId, kind, userId, once]);
}

app.get('/api/plans', (req, res) => res.json({ plans: PLANS, bonus: VISIT_BONUS }));

app.post('/api/biz/register', wrap(async (req, res) => {
  const b = req.body || {}, v = venueIn(b);
  const [lat, lng] = coords(b.lat, b.lng);
  const token = crypto.randomBytes(24).toString('base64url');
  await q(`insert into venues(owner_token,name,category,descr,address,offer,contact,logo,lat,lng,plan) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [token, v.name, v.category, v.descr, v.address, v.offer, v.contact, v.logo, lat, lng, v.plan]);
  res.status(201).json({ token });
}));

app.get('/api/biz/me', bizAuth, wrap(async (req, res) => {
  res.json({ venue: publicVenue(req.venue), plan: PLANS[req.venue.plan], bonus: VISIT_BONUS });
}));

const STAT_KINDS = ['impression', 'view', 'cta', 'route', 'idea_view', 'idea_click', 'quest', 'quest_seen', 'redeem', 'done_self'];
app.get('/api/biz/stats', bizAuth, wrap(async (req, res) => {
  const v = req.venue;
  const days = [7, 30, 90].includes(+req.query.days) ? +req.query.days : 30;
  // b.cs — начало периода, b.ps — начало предыдущего такого же периода
  const B = `with b as (select (current_date - ($2::int - 1))::timestamptz cs, (current_date - (2 * $2::int - 1))::timestamptz ps)`;
  const P = [v.id, days];
  const [totals, series, hours, weekdays, audience, dist, visitors, timing, quests, recent, allTime] = await Promise.all([
    q(`${B} select e.kind,
        count(*) filter (where e.created_at >= b.cs)::int cur,
        count(*) filter (where e.created_at < b.cs)::int prev,
        count(distinct e.user_id) filter (where e.created_at >= b.cs)::int cur_u,
        count(distinct e.user_id) filter (where e.created_at < b.cs)::int prev_u
      from venue_events e, b where e.venue_id=$1 and e.created_at >= b.ps group by e.kind`, P),
    q(`select to_char(d,'YYYY-MM-DD') d,
        ${['impression', 'view', 'cta', 'route', 'quest', 'redeem'].map(k => `count(e.id) filter (where e.kind='${k}')::int ${k}`).join(',\n        ')}
      from generate_series(current_date - ($2::int - 1), current_date, interval '1 day') d
      left join venue_events e on e.venue_id=$1 and e.created_at::date = d::date
      group by d order by d`, P),
    q(`${B} select extract(hour from e.created_at)::int h,
        count(*) filter (where kind='view')::int view, count(*) filter (where kind='redeem')::int redeem
      from venue_events e, b where e.venue_id=$1 and e.created_at >= b.cs and kind in ('view','redeem') group by 1`, P),
    q(`${B} select extract(isodow from e.created_at)::int d,
        count(*) filter (where kind='view')::int view, count(*) filter (where kind='redeem')::int redeem
      from venue_events e, b where e.venue_id=$1 and e.created_at >= b.cs and kind in ('view','redeem') group by 1`, P),
    q(`${B} select e.kind, u.gender,
        case when u.age < 25 then '18–24' when u.age < 35 then '25–34' when u.age < 45 then '35–44' else '45+' end ag,
        count(distinct u.id)::int n
      from venue_events e join users u on u.id=e.user_id, b
      where e.venue_id=$1 and e.created_at >= b.cs and e.kind in ('view','redeem') group by 1,2,3`, P),
    q(`${B} select avg(km)::float avg_km, (count(*) filter (where km <= 2))::int near, count(*)::int n from (
        select distinct on (u.id) 2 * 6371 * asin(sqrt(power(sin(radians(u.lat - $3) / 2), 2)
          + cos(radians($3)) * cos(radians(u.lat)) * power(sin(radians(u.lng - $4) / 2), 2))) km
        from venue_events e join users u on u.id=e.user_id, b
        where e.venue_id=$1 and e.kind='view' and e.created_at >= b.cs and u.lat is not null) x`, [v.id, days, v.lat, v.lng]),
    q(`select count(*)::int people, (count(*) filter (where n > 1))::int repeat from (
        select user_id, count(*) n from venue_events where venue_id=$1 and kind='redeem' group by user_id) x`, [v.id]),
    q(`${B} select avg(extract(epoch from e.created_at - qs.created_at) / 3600)::float avg_h
      from venue_events e join quests qs on qs.id=e.ref, b
      where e.venue_id=$1 and e.kind='redeem' and e.created_at >= b.cs`, P),
    q(`${B} select count(*)::int n, coalesce(avg(reward),0)::float avg_reward,
        (count(*) filter (where status='done'))::int done, (count(*) filter (where status='active'))::int opened,
        (count(*) filter (where status='new'))::int unopened
      from quests qs, b where qs.venue_id=$1 and qs.created_at >= b.cs`, P),
    q(`select qs.title, qs.status, qs.reward, to_char(qs.created_at,'DD.MM HH24:MI') at,
        exists(select 1 from venue_events e where e.ref=qs.id and e.kind='redeem') by_code
      from quests qs where qs.venue_id=$1 order by qs.created_at desc limit 15`, [v.id]),
    q(`select (count(*) filter (where kind='redeem'))::int visits, (count(*) filter (where kind='quest'))::int quests,
        min(created_at)::date since from venue_events where venue_id=$1`, [v.id]),
  ]);
  const t = Object.fromEntries(STAT_KINDS.map(k => [k, { cur: 0, prev: 0, cur_u: 0, prev_u: 0 }]));
  totals.rows.forEach(r => { t[r.kind] = r; });
  const fill = (rows, key, size, start) => Array.from({ length: size }, (_, i) => rows.find(r => r[key] === i + start) || { [key]: i + start, view: 0, redeem: 0 });
  const aud = { view: { f: 0, m: 0, ages: {} }, redeem: { f: 0, m: 0, ages: {} } };
  audience.rows.forEach(r => { const a = aud[r.kind]; a[r.gender] = (a[r.gender] || 0) + r.n; a.ages[r.ag] = (a.ages[r.ag] || 0) + r.n; });
  res.json({
    days, venue: publicVenue(v), plan: PLANS[v.plan], bonus: VISIT_BONUS,
    totals: t, series: series.rows,
    hours: fill(hours.rows, 'h', 24, 0), weekdays: fill(weekdays.rows, 'd', 7, 1),
    audience: aud, distance: dist.rows[0], visitors: visitors.rows[0],
    avgHoursToVisit: timing.rows[0].avg_h, quests: quests.rows[0], recent: recent.rows, allTime: allTime.rows[0],
  });
}));

app.patch('/api/biz/me', bizAuth, wrap(async (req, res) => {
  const b = req.body || {}, v = venueIn(b), cur = req.venue;
  const [lat, lng] = coords(b.lat, b.lng);
  // смена тарифа — снова на модерацию (оплата/подтверждение у администратора)
  const status = v.plan !== cur.plan ? 'pending' : cur.status;
  await q(`update venues set name=$2,category=$3,descr=$4,address=$5,offer=$6,contact=$7,logo=$8,lat=$9,lng=$10,plan=$11,status=$12 where id=$1`,
    [cur.id, v.name, v.category, v.descr, v.address, v.offer, v.contact, v.logo, lat, lng, v.plan, status]);
  res.json({ ok: true, status });
}));

app.post('/api/biz/redeem', bizAuth, wrap(async (req, res) => {
  const v = req.venue;
  if (v.status !== 'active') throw new Bad('Заведение ещё не активировано', 403);
  if (!PLANS[v.plan].codes) throw new Bad('Коды визита доступны на тарифе «Бизнес» и выше', 403);
  const code = String(req.body?.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) throw new Bad('Код — 6 символов');
  const r = await q(`update quests set status='done' where venue_id=$1 and code=$2 and to_id is not null and status<>'done'
    returning id, title, reward, from_id, to_id`, [v.id, code]);
  if (!r.rowCount) {
    const { rows: [x] } = await q('select status from quests where venue_id=$1 and code=$2', [v.id, code]);
    throw new Bad(x ? (x.status === 'done' ? 'Этот код уже использован' : 'Квест ещё никто не принял') : 'Код не найден', 404);
  }
  const t = r.rows[0];
  await q('update users set respect=respect+$2 where id=$1', [t.to_id, t.reward * 10 + VISIT_BONUS]);
  await q('update users set respect=respect+5 where id=$1', [t.from_id]);
  await logEvent(v.id, 'redeem', t.to_id, t.id);
  const { rows: names } = await q('select id,name from users where id = any($1)', [[t.from_id, t.to_id]]);
  const nm = id => names.find(n => n.id === id)?.name || '';
  res.json({ ok: true, title: t.title, couple: `${nm(t.from_id)} и ${nm(t.to_id)}` });
}));

// ---------- модерация (администратор) ----------
function adminAuth(req, res, next) {
  const t = req.get('x-admin-token') || '';
  const a = Buffer.from(t), b = Buffer.from(ADMIN_TOKEN);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Неверный ключ администратора' });
  next();
}
app.get('/api/admin/venues', adminAuth, wrap(async (req, res) => {
  const { rows } = await q(`select v.*,
      (select count(*)::int from venue_events e where e.venue_id=v.id and kind='redeem') visits,
      (select count(*)::int from venue_events e where e.venue_id=v.id and kind='impression' and created_at > now() - interval '30 days') imp30,
      (select count(*)::int from venue_events e where e.venue_id=v.id and kind='view' and created_at > now() - interval '30 days') views30,
      (select count(*)::int from venue_events e where e.venue_id=v.id and kind='quest' and created_at > now() - interval '30 days') quests30,
      (select count(*)::int from venue_events e where e.venue_id=v.id and kind='redeem' and created_at > now() - interval '30 days') visits30
    from venues v order by case status when 'pending' then 0 when 'active' then 1 else 2 end, created_at desc`);
  res.json({ venues: rows.map(v => ({ ...publicVenue(v), demo: !v.owner_token, visits: v.visits, imp30: v.imp30, views30: v.views30, quests30: v.quests30, visits30: v.visits30, created: v.created_at })), plans: PLANS });
}));
app.post('/api/admin/venues/:id', adminAuth, wrap(async (req, res) => {
  const status = oneOf(req.body?.status, ['pending', 'active', 'paused'], null);
  const plan = oneOf(req.body?.plan, Object.keys(PLANS), null);
  if (!status || !plan) throw new Bad('Укажите статус и тариф');
  const r = await q('update venues set status=$2, plan=$3 where id=$1', [num(req.params.id, 1, 2 ** 31 - 1, 'id'), status, plan]);
  if (!r.rowCount) throw new Bad('Заведение не найдено', 404);
  res.json({ ok: true });
}));

app.use('/api', auth);

app.post('/api/venues/:id/event', wrap(async (req, res) => {
  const kind = req.body?.kind;
  if (!(kind in CLIENT_EVENTS) || kind === 'impression') throw new Bad('Неизвестное событие');
  await trackEvent(num(req.params.id, 1, 2 ** 31 - 1, 'id'), kind, req.user.id);
  res.json({ ok: true });
}));
app.post('/api/venues/:id/view', wrap(async (req, res) => {   // совместимость со старым клиентом
  await trackEvent(num(req.params.id, 1, 2 ** 31 - 1, 'id'), 'view', req.user.id);
  res.json({ ok: true });
}));
app.post('/api/venues/impressions', wrap(async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 50).map(Number).filter(n => Number.isInteger(n) && n > 0) : [];
  for (const id of new Set(ids)) await trackEvent(id, 'impression', req.user.id);
  res.json({ ok: true });
}));

app.patch('/api/me', wrap(async (req, res) => {
  const b = req.body || {}, u = req.user;
  if ('lat' in b && Object.keys(b).length <= 2) {
    const [lat, lng] = coords(b.lat, b.lng);
    await q('update users set lat=$2,lng=$3 where id=$1', [u.id, lat, lng]);
  } else {
    const p = profile(b);
    await q('update users set name=$2,age=$3,gender=$4,look=$5,about=$6,photo=$7 where id=$1',
      [u.id, p.name, p.age, p.gender, p.look, p.about, p.photo]);
  }
  res.json({ ok: true });
}));

app.get('/api/state', wrap(async (req, res) => {
  const me = req.user;
  const people = await q(`
    select u.id::text id, u.name, u.age, u.gender, u.about, u.photo, u.tags, u.lat, u.lng, u.is_demo demo, u.vip,
      exists(select 1 from likes where from_id=$1 and to_id=u.id) liked,
      exists(select 1 from likes where from_id=$1 and to_id=u.id) and exists(select 1 from likes where from_id=u.id and to_id=$1) match
    from users u
    where u.id<>$1 and u.lat is not null
      and not exists(select 1 from skips where from_id=$1 and to_id=u.id)
      and ($2='all' or u.gender=$2
           or (exists(select 1 from likes where from_id=$1 and to_id=u.id) and exists(select 1 from likes where from_id=u.id and to_id=$1)))
    order by u.is_demo, u.created_at desc
    limit 300`, [me.id, me.look]);
  const quests = await q(`
    select qs.id, qs.title, qs.descr, qs.reward, qs.icon, qs.place, qs.lat, qs.lng, qs.status, qs.code,
      extract(epoch from qs.created_at)*1000 ts,
      case when qs.from_id=$1 then 'out' else 'in' end dir,
      o.id::text o_id, o.name o_name, o.photo o_photo,
      v.id::text v_id, v.name v_name, v.offer v_offer
    from quests qs
    left join users o on o.id = case when qs.from_id=$1 then qs.to_id else qs.from_id end
    left join venues v on v.id = qs.venue_id
    where qs.from_id=$1 or qs.to_id=$1
    order by qs.created_at desc`, [me.id]);
  const venues = await q(`
    select id::text id, name, category, descr, address, offer, logo, lat, lng, plan, owner_token is null demo
    from venues where status='active'
    order by case plan when 'premium' then 0 when 'business' then 1 else 2 end, created_at`);
  res.json({
    me: publicMe(me),
    people: people.rows,
    venues: venues.rows.map(v => ({ ...v, ideas: PLANS[v.plan].ideas, codes: PLANS[v.plan].codes })),
    bonus: VISIT_BONUS,
    quests: quests.rows.map(({ o_id, o_name, o_photo, v_id, v_name, v_offer, ts, ...r }) => ({
      ...r, ts: Math.round(+ts),
      other: o_id ? { id: o_id, name: o_name, photo: o_photo } : null,
      venue: v_id ? { id: v_id, name: v_name, offer: v_offer } : null,
    })),
  });
}));

app.post('/api/likes', wrap(async (req, res) => {
  const me = req.user;
  const to = num(req.body?.to, 1, 2 ** 31 - 1, 'анкета');
  const { rows: [t] } = await q('select * from users where id=$1', [to]);
  if (!t || t.id === me.id) throw new Bad('Анкета не найдена', 404);
  await q('insert into likes(from_id,to_id) values($1,$2) on conflict do nothing', [me.id, to]);
  let reply = false;
  if (t.is_demo && t.likes_back) {
    const r = await q('insert into likes(from_id,to_id) values($1,$2) on conflict do nothing', [to, me.id]);
    reply = r.rowCount > 0;
  }
  const { rows: [m] } = await q('select exists(select 1 from likes where from_id=$1 and to_id=$2) v', [to, me.id]);
  if (m.v && reply) {
    // демо-анкета присылает первый квест
    setTimeout(async () => {
      try {
        const { rows: [c] } = await q('select count(*)::int n from quests where to_id=$1 and from_id in (select id from users where is_demo)', [me.id]);
        const d = DEMO_TASKS[c.n % DEMO_TASKS.length];
        await q(`insert into quests(id,from_id,to_id,title,descr,reward,icon,place,lat,lng) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [crypto.randomBytes(8).toString('base64url'), to, me.id, d.title, d.descr, d.reward, d.icon, d.place, d.lat, d.lng]);
      } catch (e) { console.error('demo quest', e); }
    }, DEMO_REPLY_MS);
  }
  res.json({ match: m.v });
}));

app.post('/api/skips', wrap(async (req, res) => {
  const to = num(req.body?.to, 1, 2 ** 31 - 1, 'анкета');
  await q('insert into skips(from_id,to_id) values($1,$2) on conflict do nothing', [req.user.id, to]);
  res.json({ ok: true });
}));

app.post('/api/quests', wrap(async (req, res) => {
  const me = req.user, b = req.body || {};
  let to = null;
  if (b.to) {
    to = num(b.to, 1, 2 ** 31 - 1, 'получатель');
    const { rows: [m] } = await q(`select exists(select 1 from likes where from_id=$1 and to_id=$2) and exists(select 1 from likes where from_id=$2 and to_id=$1) v`, [me.id, to]);
    if (!m.v) throw new Bad('Квест можно отправить только взаимной симпатии', 403);
  }
  let venue = null;
  if (b.venue) {
    const { rows: [v] } = await q(`select * from venues where id=$1 and status='active'`, [num(b.venue, 1, 2 ** 31 - 1, 'заведение')]);
    if (!v) throw new Bad('Заведение не найдено', 404);
    venue = v;
  }
  const [lat, lng] = venue ? [venue.lat, venue.lng] : coords(b.lat, b.lng);
  const id = crypto.randomBytes(8).toString('base64url');
  const code = venue && PLANS[venue.plan].codes ? genCode() : null;
  await q(`insert into quests(id,from_id,to_id,title,descr,reward,icon,place,lat,lng,venue_id,code) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [id, me.id, to, str(b.title, 60, true, 'Название'), str(b.desc, 300), Math.round(num(b.reward, 1, 3, 'награда')), oneOf(b.icon, ICONS, 'heart'),
     venue ? venue.name : str(b.place, 60), lat, lng, venue?.id ?? null, code]);
  if (venue) logEvent(venue.id, 'quest', me.id, id);
  if (to) {
    const { rows: [t] } = await q('select is_demo from users where id=$1', [to]);
    if (t?.is_demo) {
      // демо-анкета «выполняет» квест
      setTimeout(async () => {
        try {
          const r = await q(`update quests set status='done' where id=$1 and status<>'done' returning from_id`, [id]);
          if (r.rowCount) await q('update users set respect=respect+5 where id=$1', [r.rows[0].from_id]);
        } catch (e) { console.error('demo done', e); }
      }, DEMO_DONE_MS);
    }
  }
  res.status(201).json({ id });
}));

app.post('/api/quests/:id/seen', wrap(async (req, res) => {
  const r = await q(`update quests set status='active' where id=$1 and to_id=$2 and status='new' returning venue_id`, [req.params.id, req.user.id]);
  if (r.rows[0]?.venue_id) logEvent(r.rows[0].venue_id, 'quest_seen', req.user.id, req.params.id);
  res.json({ ok: true });
}));

app.post('/api/quests/:id/done', wrap(async (req, res) => {
  const r = await q(`update quests set status='done' where id=$1 and to_id=$2 and status<>'done' returning reward, from_id, venue_id`, [req.params.id, req.user.id]);
  if (!r.rowCount) throw new Bad('Квест не найден', 404);
  const { reward, from_id, venue_id } = r.rows[0];
  if (venue_id) logEvent(venue_id, 'done_self', req.user.id, req.params.id);
  await q('update users set respect=respect+$2 where id=$1', [req.user.id, reward * 10]);
  await q('update users set respect=respect+5 where id=$1', [from_id]);
  res.json({ ok: true, respect: reward * 10 });
}));

app.post('/api/quests/:id/claim', wrap(async (req, res) => {
  const me = req.user.id;
  const r = await q(`update quests set to_id=$2 where id=$1 and to_id is null and from_id<>$2 returning id`, [req.params.id, me]);
  if (!r.rowCount) {
    const { rows: [x] } = await q('select to_id, from_id from quests where id=$1', [req.params.id]);
    if (!x) throw new Bad('Квест не найден', 404);
    if (x.from_id === me) throw new Bad('Это ваш собственный квест', 409);
    if (x.to_id !== me) throw new Bad('Этот квест уже принял кто-то другой', 409);
  }
  res.json({ ok: true });
}));

app.delete('/api/quests/:id', wrap(async (req, res) => {
  await q('delete from quests where id=$1 and (from_id=$2 or to_id=$2)', [req.params.id, req.user.id]);
  res.json({ ok: true });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Не найдено' }));
app.use(express.static(PUBLIC_DIR));
app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Слишком большой запрос' });
  console.error(err);
  res.status(500).json({ error: 'Ошибка сервера' });
});

await waitForDb();
await migrate();
app.listen(PORT, () => console.log(`listening on :${PORT}`));
