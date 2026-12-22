-- El registre sobreviu a la sala fins que el disc confirma la supressió.
create table if not exists viral.media (
 id text primary key check(id ~ '^[0-9a-f]{48}$'),
 room text references viral.rooms(code) on delete set null,
 owner_hash text not null,
 round_no integer not null,
 slot_version integer not null,
 item integer not null,
 kind text not null check (kind in ('foto','video')),
 stage text not null check(stage in ('upload','checking','ready','published','trash')),
 total integer not null check(total between 1 and 15000000),
 received integer not null default 0,
 expires bigint not null
);
create index if not exists media_room on viral.media(room,owner_hash);
create index if not exists media_expiry on viral.media(expires);
alter table viral.media enable row level security;
revoke all on viral.media from public;
