import express from 'express';
import pg from 'pg';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMO_PEOPLE, DEMO_TASKS, DEMO_VENUES } from './seed.js';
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
  const { rows } = await q('select count(*)::int n from users where is_demo');
  if (!rows[0].n) {
    for (const p of DEMO_PEOPLE) {
      await q(`insert into users(name,age,gender,about,tags,lat,lng,is_demo,likes_back) values($1,$2,$3,$4,$5,$6,$7,true,$8)`,
        [p.name, p.age, p.gender, p.about, p.tags, p.lat, p.lng, p.likesBack]);
    }
    console.log(`seeded ${DEMO_PEOPLE.length} demo profiles`);
  }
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
const publicMe = u => ({ id: String(u.id), name: u.name, age: u.age, gender: u.gender, look: u.look, about: u.about, photo: u.photo, lat: u.lat, lng: u.lng, respect: u.respect });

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
const logEvent = (venueId, kind, userId) => q('insert into venue_events(venue_id,kind,user_id) values($1,$2,$3)', [venueId, kind, userId]).catch(e => console.error('event', e));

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
  const v = req.venue;
  const totals = await q(`select kind, count(*)::int n, (count(*) filter (where created_at > now() - interval '7 days'))::int week
    from venue_events where venue_id=$1 group by kind`, [v.id]);
  const days = await q(`select to_char(d,'YYYY-MM-DD') d,
      count(e.id) filter (where e.kind='view')::int view,
      count(e.id) filter (where e.kind='quest')::int quest,
      count(e.id) filter (where e.kind='redeem')::int redeem
    from generate_series(current_date - 13, current_date, interval '1 day') d
    left join venue_events e on e.venue_id=$1 and e.created_at::date = d::date
    group by d order by d`, [v.id]);
  const recent = await q(`select qs.title, qs.status, to_char(qs.created_at,'DD.MM HH24:MI') at, f.name from_name, t.name to_name
    from quests qs join users f on f.id=qs.from_id left join users t on t.id=qs.to_id
    where qs.venue_id=$1 order by qs.created_at desc limit 10`, [v.id]);
  const stat = Object.fromEntries(['view', 'quest', 'redeem'].map(k => [k, { total: 0, week: 0 }]));
  totals.rows.forEach(r => { stat[r.kind] = { total: r.n, week: r.week }; });
  res.json({ venue: publicVenue(v), plan: PLANS[v.plan], stats: stat, days: days.rows, recent: recent.rows });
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
    returning title, reward, from_id, to_id`, [v.id, code]);
  if (!r.rowCount) {
    const { rows: [x] } = await q('select status from quests where venue_id=$1 and code=$2', [v.id, code]);
    throw new Bad(x ? (x.status === 'done' ? 'Этот код уже использован' : 'Квест ещё никто не принял') : 'Код не найден', 404);
  }
  const t = r.rows[0];
  await q('update users set respect=respect+$2 where id=$1', [t.to_id, t.reward * 10 + VISIT_BONUS]);
  await q('update users set respect=respect+5 where id=$1', [t.from_id]);
  await logEvent(v.id, 'redeem', t.to_id);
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
  const { rows } = await q(`select v.*, (select count(*)::int from venue_events e where e.venue_id=v.id and kind='redeem') visits
    from venues v order by case status when 'pending' then 0 when 'active' then 1 else 2 end, created_at desc`);
  res.json({ venues: rows.map(v => ({ ...publicVenue(v), demo: !v.owner_token, visits: v.visits, created: v.created_at })), plans: PLANS });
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

app.post('/api/venues/:id/view', wrap(async (req, res) => {
  const id = num(req.params.id, 1, 2 ** 31 - 1, 'id');
  // одна засчитанная просмотр-карточка на пользователя в день
  await q(`insert into venue_events(venue_id,kind,user_id)
    select $1,'view',$2 where exists(select 1 from venues where id=$1 and status='active')
      and not exists(select 1 from venue_events where venue_id=$1 and kind='view' and user_id=$2 and created_at::date=current_date)`, [id, req.user.id]);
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
    select u.id::text id, u.name, u.age, u.gender, u.about, u.photo, u.tags, u.lat, u.lng, u.is_demo demo,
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
  if (venue) logEvent(venue.id, 'quest', me.id);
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
  await q(`update quests set status='active' where id=$1 and to_id=$2 and status='new'`, [req.params.id, req.user.id]);
  res.json({ ok: true });
}));

app.post('/api/quests/:id/done', wrap(async (req, res) => {
  const r = await q(`update quests set status='done' where id=$1 and to_id=$2 and status<>'done' returning reward, from_id`, [req.params.id, req.user.id]);
  if (!r.rowCount) throw new Bad('Квест не найден', 404);
  const { reward, from_id } = r.rows[0];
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
