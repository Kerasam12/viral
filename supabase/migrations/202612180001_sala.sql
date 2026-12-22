-- El navegador mai no accedeix directament a aquest esquema.
create schema if not exists viral;
revoke all on schema viral from public;
create table if not exists viral.rooms (
 code text primary key check(length(code)=6),
 expires bigint not null,
 state jsonb not null check(jsonb_typeof(state)='object'),
 version bigint not null default 0
);
create index if not exists rooms_expiration on viral.rooms(expires);
create table if not exists viral.devices (
 digest text primary key, room text not null references viral.rooms(code) on delete cascade,
 seen bigint not null
);
create index if not exists devices_room on viral.devices(room);
create table if not exists viral.results (
 room text not null references viral.rooms(code) on delete cascade,
 round_no int not null, snapshot jsonb not null,
 primary key(room,round_no)
);
alter table viral.rooms enable row level security;
alter table viral.devices enable row level security;
alter table viral.results enable row level security;
revoke all on all tables in schema viral from public;
-- RLS sense polítiques d'accés de client. Només el propietari de les taules
-- executa les transaccions des de Next.js i filtra la resposta per sessió.
