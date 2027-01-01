-- XDESEROS · Locke comunitario — base de datos
-- Pégalo entero en Supabase > SQL Editor y pulsa "Run". Se puede volver a ejecutar sin perder datos.

create table if not exists public.config (
  id int primary key default 1 check (id = 1),
  titulo text not null default 'XDESEROS',
  vidas_iniciales int not null default 10 check (vidas_iniciales between 0 and 999),
  perfil text check (perfil in ('dp','pt','hgss','bw','b2w2','esm','rfvh','bb2')),
  rom_nombre text,
  rom_sha256 text check (rom_sha256 ~ '^[0-9a-f]{64}$'),
  turbo boolean not null default false,
  bloquear_sin_vidas boolean not null default false,
  abierto boolean not null default true
);
-- Los juegos: al añadir uno, aquí y arriba
alter table public.config drop constraint if exists config_perfil_check;
alter table public.config add constraint config_perfil_check check (perfil in ('dp','pt','hgss','bw','b2w2','esm','rfvh','bb2'));
-- Las muertes que quitan vida: desde cuántas medallas (0, desde el principio) y si dejan de quitarla al pasarse la liga
alter table public.config add column if not exists muertes_desde int not null default 1 check (muertes_desde between 0 and 8);
alter table public.config add column if not exists muertes_hasta_liga boolean not null default true;
-- Si los jugadores tienen «Mis Pokémon» mientras juegan, con sus IV y EV
alter table public.config add column if not exists ver_pokemon boolean not null default true;
-- Cuántas cartas salen de un cofre
alter table public.config add column if not exists cofre_cartas int not null default 3 check (cofre_cartas between 1 and 10);
-- Objetos con los que empieza cada partida: [{ n: número, c: cantidad }]
alter table public.config add column if not exists objetos_iniciales jsonb not null default '[]';
-- Probabilidad de cada rareza, en %. Suman 100 (lo comprueba la función)
alter table public.config add column if not exists cofre_rarezas jsonb not null default '{"comun":60,"rara":25,"epica":10,"legendaria":5}';
alter table public.config drop column if exists obs_clave;   -- de una página que ya no existe
-- Lo que da cada medalla nueva, y si en el wondertrade pueden tocar legendarios
alter table public.config add column if not exists medalla_tiradas int not null default 0 check (medalla_tiradas between 0 and 10);
alter table public.config add column if not exists medalla_intercambios int not null default 0 check (medalla_intercambios between 0 and 10);
-- Lo que da ganar a alguien concreto: [{ e: líder, rival…, que: cofres, tiradas o intercambios, n: cuántos, cada: también en los demás combates con él }]
alter table public.config add column if not exists premios_entrenadores jsonb not null default '[]';
alter table public.config add column if not exists wonder_legendarios boolean not null default true;
insert into public.config (id) values (1) on conflict do nothing;

create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create table if not exists public.jugadores (
  id uuid primary key references auth.users on delete cascade,
  nick text not null,
  correo text not null,                -- cuenta de Google con la que entra. Solo lo ven los administradores
  activo boolean not null default true,
  vidas int not null check (vidas between 0 and 999),
  medallas int not null default 0,
  medallas_max int not null default 8,
  tiempo int not null default 0,
  ultimo_guardado timestamptz,
  creado timestamptz not null default now()
);
alter table public.jugadores add column if not exists insignias int;   -- qué medallas tiene: un bit por cada una (0-7 Johto, 8-15 Kanto). Nulo si el juego no lo dice
alter table public.jugadores add column if not exists tiradas int not null default 0 check (tiradas between 0 and 999);        -- de la ruleta
alter table public.jugadores add column if not exists intercambios int not null default 0 check (intercambios between 0 and 999);   -- del wondertrade
alter table public.jugadores add column if not exists iniciales_dados boolean not null default false;   -- los objetos con los que se empieza
-- Cuántas medallas se han premiado ya. Al crearla, las que tiene cada uno: no se pagan las de antes
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jugadores' and column_name = 'medallas_premiadas') then
    alter table public.jugadores add column medallas_premiadas int not null default 0;
    update public.jugadores set medallas_premiadas = medallas;
  end if;
end $$;
-- A quién ha ganado ya, por su número y separados por comas. Nulo en quien ya jugaba al crear la columna: su primer guardado lo apunta sin premiar nada
alter table public.jugadores add column if not exists entrenadores_ganados text;
alter table public.jugadores alter column entrenadores_ganados set default '';
create unique index if not exists jugadores_nick on public.jugadores (lower(nick));
create unique index if not exists jugadores_correo on public.jugadores (lower(correo));

create table if not exists public.sesiones (
  id uuid primary key default gen_random_uuid(),
  jugador uuid not null references public.jugadores on delete cascade,
  inicio timestamptz not null default now(),
  latido timestamptz not null default now(),
  fin timestamptz,
  motivo text,
  tiempo int                       -- segundos de juego vistos en la consola en la última señal
);
create index if not exists sesiones_jugador on public.sesiones (jugador, inicio desc);

create table if not exists public.eventos (
  id bigint generated always as identity primary key,
  uid uuid not null unique default gen_random_uuid(),
  jugador uuid not null references public.jugadores on delete cascade,
  sesion uuid references public.sesiones on delete set null,
  tipo text not null,
  datos jsonb not null default '{}',
  momento timestamptz not null default now()
);
create index if not exists eventos_jugador on public.eventos (jugador, id desc);
create index if not exists eventos_tipo on public.eventos (jugador, tipo);

create table if not exists public.partidas (
  id uuid primary key default gen_random_uuid(),
  orden bigint generated always as identity,
  jugador uuid not null references public.jugadores on delete cascade,
  sesion uuid references public.sesiones on delete set null,
  archivo text not null,
  sha256 text not null,
  tiempo int not null,
  medallas int not null,
  avisos text[] not null default '{}',
  momento timestamptz not null default now()
);
create index if not exists partidas_jugador on public.partidas (jugador, orden desc);

create table if not exists public.capturas (
  id bigint generated always as identity primary key,
  jugador uuid not null references public.jugadores on delete cascade,
  clave text not null,
  especie int not null,
  especie_nombre text not null,
  especie_actual text not null,
  nivel int,
  nivel_actual int,
  naturaleza text not null,
  habilidad text not null,
  lugar int,
  ruta text not null,
  origen text not null,
  variocolor boolean not null default false,
  momento timestamptz not null default now(),
  unique (jugador, clave)
);

create table if not exists public.muertes (
  id bigint generated always as identity primary key,
  jugador uuid not null references public.jugadores on delete cascade,
  clave text not null,
  especie_nombre text not null,
  nivel int,
  ruta text,
  anulada boolean not null default false,
  momento timestamptz not null default now(),
  unique (jugador, clave)
);

-- La ROM randomizada de cada jugador, como parche cifrado sobre la ROM del locke. Quien no tenga fila juega con la ROM tal cual
create table if not exists public.randomizados (
  jugador uuid primary key references public.jugadores on delete cascade,
  id uuid not null,
  archivo text,                        -- nulo tras restaurar una copia de seguridad: hay que volver a cargarlo
  clave text,                          -- con la que está cifrado el archivo
  base text not null check (base ~ '^[0-9a-f]{64}$'),       -- huella de la ROM sobre la que se aplica
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),   -- huella de la ROM randomizada
  nombre text not null,
  bytes int not null,
  momento timestamptz not null default now()
);

-- Qué notificaciones ha leído ya cada administrador
create table if not exists public.notificaciones_leidas (
  admin uuid not null references public.admins on delete cascade,
  evento bigint not null references public.eventos on delete cascade,
  primary key (admin, evento)
);
create index if not exists notificaciones_leidas_evento on public.notificaciones_leidas (evento);

-- Habilidades, ataques y demás de cada ROM en uso, leídos de la propia ROM (docs/js/nucleo/rom.js)
create table if not exists public.datos_rom (
  sha256 text primary key check (sha256 ~ '^[0-9a-f]{64}$'),
  datos jsonb not null
);

-- Las cartas que pueden salir. efecto: qué da (servidor/fuente/cartas.ts)
create table if not exists public.cartas (
  id bigint generated always as identity primary key,
  nombre text not null,
  texto text not null default '',
  color text not null,
  rareza text not null check (rareza in ('comun','rara','epica','legendaria')),
  efecto jsonb not null,
  activa boolean not null default true
);
-- Las imágenes propias de las cartas. id: huella SHA-256 de los datos, así que la misma solo está una vez
create table if not exists public.dibujos (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  datos text not null,                       -- data:image/…;base64
  creado timestamptz not null default now()
);
alter table public.cartas add column if not exists dibujo text;   -- nulo, el icono de lo que da. Las ya repartidas llevan el suyo en su copia
create table if not exists public.cofres (
  id bigint generated always as identity primary key,
  jugador uuid not null references public.jugadores on delete cascade,
  dado timestamptz not null default now(),
  abierto timestamptz
);
alter table public.cofres add column if not exists cartas int check (cartas between 1 and 10);   -- cuántas salen; nulo, las que digan los ajustes
create index if not exists cofres_jugador on public.cofres (jugador, id);
create index if not exists cofres_abierto on public.cofres (abierto desc) where abierto is not null;
-- Las que han tocado. Llevan su propia copia: cambiar o borrar una carta no cambia las que ya están repartidas
create table if not exists public.cartas_jugador (
  id bigint generated always as identity primary key,
  jugador uuid not null references public.jugadores on delete cascade,
  cofre bigint references public.cofres on delete cascade,   -- nulo si salió en la ruleta
  carta jsonb not null,
  usada timestamptz
);
alter table public.cartas_jugador alter column cofre drop not null;
create index if not exists cartas_jugador_jugador on public.cartas_jugador (jugador, id);
create index if not exists cartas_jugador_cofre on public.cartas_jugador (cofre);

create table if not exists public.ruleta (
  id bigint generated always as identity primary key,
  nombre text not null,
  color text not null,
  peso int not null check (peso between 1 and 1000),   -- cuanto más, más sale
  efecto jsonb not null,                               -- como en las cartas, o { tipo: 'nada' }
  activa boolean not null default true
);

-- El juego en el que se guardó cada carta o premio por última vez: si el locke es de otro, se revisa si vale. A lo que ya había se le pone el de ahora, solo la primera vez
do $$
declare t text;
begin
  foreach t in array array['cartas','ruleta'] loop
    if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'juego') then
      execute format('alter table public.%I add column juego text', t);
      execute format('update public.%I set juego = (select perfil from public.config where id = 1)', t);
    end if;
  end loop;
end $$;

-- Lo que escriben los jugadores a los administradores. datos: cómo iba su partida al mandarlo
create table if not exists public.tickets (
  id bigint generated always as identity primary key,
  jugador uuid not null references public.jugadores on delete cascade,
  texto text not null,
  datos jsonb not null default '{}',
  momento timestamptz not null default now(),
  resuelto timestamptz                       -- nulo mientras esté pendiente
);
create index if not exists tickets_jugador on public.tickets (jugador, id);

-- El overlay para OBS de cada jugador que lo quiera. Quien tenga la clave ve su equipo, sin entrar
create table if not exists public.overlays (
  jugador uuid primary key references public.jugadores on delete cascade,
  clave text not null unique check (clave ~ '^[0-9a-f]{32}$'),
  camara boolean not null default true,
  capturas boolean not null default true,    -- si enseña cada captura y cada muerte cuando pasan
  muertes boolean not null default true,
  equipo jsonb not null default '[]'
);
-- El dibujo que va detrás, el mismo para todos: uno con sitio para la cámara y otro sin él
create table if not exists public.fondos (
  variante text primary key check (variante in ('con','sin')),
  datos text not null,                       -- la imagen, como data:image/…;base64
  version uuid not null
);

-- ───────────── Permisos: por defecto nadie ve nada ─────────────
create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

do $$
declare t text;
begin
  foreach t in array array['config','admins','jugadores','sesiones','eventos','partidas','capturas','muertes','randomizados','notificaciones_leidas','datos_rom','cartas','cofres','cartas_jugador','ruleta','overlays','fondos','dibujos','tickets'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists admins_leen on public.%I', t);
    execute format('create policy admins_leen on public.%I for select to authenticated using (public.es_admin())', t);
  end loop;
end $$;
grant usage on all sequences in schema public to service_role;
-- Las escrituras solo las hace la función "locke" con la clave secreta del servidor.

-- ───────────── Lo único público: el título y los ajustes que necesita la página de jugar ─────────────
create or replace view public.publico_config as
  select titulo, vidas_iniciales, perfil, abierto from public.config;

revoke all on public.publico_config from anon, authenticated;
grant select on public.publico_config to anon, authenticated;

-- ───────────── Overlay para OBS: público solo para quien tenga la clave ─────────────
create or replace function public.overlay(direccion text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nick', j.nick, 'camara', o.camara, 'equipo', o.equipo,
    'fondo', (select f.version from public.fondos f where f.variante = case when o.camara then 'con' else 'sin' end),
    'avisos', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'tipo', e.tipo, 'especie', e.datos->'especie', 'nombre', e.datos->'pokemon', 'nivel', e.datos->'nivel', 'variocolor', e.datos->'variocolor') order by e.id)
      from (select * from public.eventos u where u.jugador = o.jugador order by u.id desc limit 50) e   -- se pregunta cada pocos segundos: no se recorre todo su registro
      where e.momento > now() - interval '2 minutes'
        and ((o.capturas and e.tipo = 'captura') or (o.muertes and e.tipo = 'muerte' and not e.datos ? 'no_cuenta'))), '[]'))
  from public.overlays o join public.jugadores j on j.id = o.jugador and j.activo
  where o.clave = direccion $$;
create or replace function public.overlay_fondo(direccion text) returns text
language sql stable security definer set search_path = '' as $$
  select f.datos from public.overlays o join public.jugadores j on j.id = o.jugador and j.activo
  join public.fondos f on f.variante = case when o.camara then 'con' else 'sin' end where o.clave = direccion $$;
revoke all on function public.overlay(text), public.overlay_fondo(text) from public;
grant execute on function public.overlay(text), public.overlay_fondo(text) to anon, authenticated;

-- ───────────── Clasificación: solo para administradores ─────────────
-- security_invoker: se leen con los permisos de quien pregunta, así que valen las políticas de las tablas
drop view if exists public.publico_clasificacion, public.publico_capturas;
create or replace view public.clasificacion with (security_invoker = true) as
  select j.id, j.nick, j.vidas as vidas_max, d.n as muertes, greatest(j.vidas - d.n, 0) as vidas,
         j.medallas, j.medallas_max, j.tiempo, j.ultimo_guardado,
         (select count(*)::int from public.capturas c where c.jugador = j.id) as capturas,
         exists (select 1 from public.sesiones s where s.jugador = j.id and s.fin is null
                 and s.latido > now() - interval '3 minutes') as jugando,
         j.insignias
  from public.jugadores j
  cross join lateral (select count(*)::int as n from public.muertes m where m.jugador = j.id and not m.anulada) d
  where j.activo;

create or replace view public.clasificacion_capturas with (security_invoker = true) as
  select c.id, c.jugador, c.especie, c.especie_nombre, c.especie_actual, c.nivel, c.naturaleza, c.habilidad,
         c.ruta, c.origen, c.variocolor, c.momento, (m.id is not null) as muerto
  from public.capturas c
  join public.jugadores j on j.id = c.jugador and j.activo
  left join public.muertes m on m.jugador = c.jugador and m.clave = c.clave and not m.anulada;

revoke all on public.clasificacion, public.clasificacion_capturas from anon, authenticated;
grant select on public.clasificacion, public.clasificacion_capturas to authenticated;

-- Los sucesos que un administrador tiene que mirar, y si quien pregunta ya los ha leído
create or replace view public.notificaciones with (security_invoker = true) as
  select e.*, exists (select 1 from public.notificaciones_leidas l where l.evento = e.id and l.admin = auth.uid()) as leida
  from public.eventos e
  where e.tipo in ('muerto_pelea', 'sobrenivel', 'sin_guardar', 'ticket')
     or (e.tipo = 'partida_guardada' and e.datos->'avisos' is not null and e.datos->'avisos' <> '[]'::jsonb)
     or (e.tipo = 'captura' and e.datos->>'fuera' = 'true')
     or (e.tipo = 'carta_usada' and e.datos->>'manual' = 'true');
revoke all on public.notificaciones from anon, authenticated;
grant select on public.notificaciones to authenticated;

-- ───────────── Utilidades del servidor ─────────────
-- Cierra las sesiones que llevan más de 3 minutos sin dar señales (corte de luz, pestaña matada…)
create or replace function public.cerrar_caducadas() returns void
language sql security definer set search_path = '' as $$
  with c as (
    update public.sesiones set fin = latido, motivo = 'sin_senal'
    where fin is null and latido < now() - interval '3 minutes'
    returning id, jugador, latido, inicio
  )
  insert into public.eventos (jugador, sesion, tipo, datos, momento)
  select jugador, id, 'sesion_cierre',
         jsonb_build_object('motivo', 'sin_senal', 'duracion', extract(epoch from latido - inicio)::int), latido from c;
$$;

create or replace function public.hacer_admin(correo text) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  select id into u from auth.users where lower(email) = lower(correo);
  if u is null then return 'No existe ningún usuario con ese correo. Créalo antes en Authentication > Users.'; end if;
  insert into public.admins values (u) on conflict do nothing;
  return 'Hecho: ' || correo || ' ya es administrador.';
end $$;

-- Cuenta que ya existe con ese correo: un administrador que también juega
create or replace function public.cuenta_de(correo text) returns uuid
language sql stable security definer set search_path = '' as
$$ select id from auth.users where lower(email) = lower(correo) $$;

-- Al cambiarle el correo a un jugador, la cuenta de Google anterior deja de servir y se cierran sus sesiones
create or replace function public.olvidar_google(cuenta uuid) returns void
language sql security definer set search_path = '' as $$
  delete from auth.identities where user_id = cuenta and provider = 'google';
  delete from auth.sessions where user_id = cuenta;
$$;

revoke all on function public.cerrar_caducadas(), public.hacer_admin(text), public.cuenta_de(text), public.olvidar_google(uuid) from public, anon, authenticated;
grant execute on function public.cerrar_caducadas(), public.cuenta_de(text), public.olvidar_google(uuid) to service_role;
revoke all on function public.es_admin() from public, anon;
grant execute on function public.es_admin() to authenticated, service_role;

-- Almacén PRIVADO de partidas (sin políticas = solo el servidor puede tocarlo)
insert into storage.buckets (id, name, public) values ('partidas', 'partidas', false)
on conflict (id) do update set public = false;

-- Música y sonidos de la ruleta: cualquiera puede oírlos; sin políticas, solo se suben desde el panel de Supabase
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('sonidos', 'sonidos', true, 5242880, '{audio/mp4}')
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
