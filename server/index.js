import express from 'express';
import pg from 'pg';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMO_PEOPLE, DEMO_TASKS } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 8080;
const PUBLIC_DIR = process.env.PUBLIC_DIR || path.join(__dirname, 'public');
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const q = (text, params) => pool.query(text, params);

// Только Тюмень
const B = { minLat: 57.03, maxLat: 57.27, minLng: 65.30, maxLng: 65.80 };
const ICONS = ['heart', 'coffee', 'food', 'bar', 'home', 'shirt', 'gift', 'film', 'shop', 'sport'];
const DEMO_REPLY_MS = 3000;
const DEMO_DONE_MS = 9000;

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
  `);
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

app.use('/api', auth);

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
    select qs.id, qs.title, qs.descr, qs.reward, qs.icon, qs.place, qs.lat, qs.lng, qs.status,
      extract(epoch from qs.created_at)*1000 ts,
      case when qs.from_id=$1 then 'out' else 'in' end dir,
      o.id::text o_id, o.name o_name, o.photo o_photo
    from quests qs
    left join users o on o.id = case when qs.from_id=$1 then qs.to_id else qs.from_id end
    where qs.from_id=$1 or qs.to_id=$1
    order by qs.created_at desc`, [me.id]);
  res.json({
    me: publicMe(me),
    people: people.rows,
    quests: quests.rows.map(({ o_id, o_name, o_photo, ts, ...r }) => ({ ...r, ts: Math.round(+ts), other: o_id ? { id: o_id, name: o_name, photo: o_photo } : null })),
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
  const [lat, lng] = coords(b.lat, b.lng);
  const id = crypto.randomBytes(8).toString('base64url');
  await q(`insert into quests(id,from_id,to_id,title,descr,reward,icon,place,lat,lng) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [id, me.id, to, str(b.title, 60, true, 'Название'), str(b.desc, 300), Math.round(num(b.reward, 1, 3, 'награда')), oneOf(b.icon, ICONS, 'heart'), str(b.place, 60), lat, lng]);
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
