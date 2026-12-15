-- Hikâye Yolu: veritabanı şeması
-- Öğrenciler ad yerine öğretmenin verdiği bir kodla girer (kişisel veri tutulmaz).
-- Tablolara doğrudan erişim kapalıdır (RLS açık, politika yok); uygulama yalnızca
-- aşağıdaki fonksiyonları çağırabilir.

create table if not exists public.ogrenciler (
  id uuid primary key default gen_random_uuid(),
  kod text not null unique,
  takma_ad text,
  grup text,
  olusturma timestamptz not null default now()
);

create table if not exists public.etkinlik_kayitlari (
  id bigint generated always as identity primary key,
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  hafta int not null,
  asama int not null,
  etkinlik text not null,
  baslangic timestamptz,
  bitis timestamptz,
  sure_sn int generated always as (extract(epoch from (bitis - baslangic))::int) stored,
  deneme int,
  dogru_orani numeric(5,2),
  yardim jsonb default '{}'::jsonb,
  yanit jsonb default '{}'::jsonb,
  olusturma timestamptz not null default now()
);
create index if not exists etkinlik_kayitlari_ogrenci_idx on public.etkinlik_kayitlari(ogrenci_id, hafta);

create table if not exists public.ilerleme (
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  hafta int not null,
  etkinlik text not null,
  asama int not null,
  xp int not null default 0,
  yildiz int not null default 0,
  tamamlanma timestamptz not null default now(),
  primary key (ogrenci_id, hafta, etkinlik)
);

create table if not exists public.yazilar (
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  hafta int not null,
  asama int not null,
  veri jsonb not null default '{}'::jsonb,          -- resim, taslak adımları, metin, öz değerlendirme
  ogretmen_puan jsonb,                              -- dereceli puanlama anahtarı
  ogretmen_geri_bildirim text,                      -- iki yıldız bir dilek
  guncelleme timestamptz not null default now(),
  primary key (ogrenci_id, hafta, asama)
);

alter table public.ogrenciler enable row level security;
alter table public.etkinlik_kayitlari enable row level security;
alter table public.ilerleme enable row level security;
alter table public.yazilar enable row level security;

create or replace function public._ogrenci(p_kod text) returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.ogrenciler where kod = upper(trim(p_kod));
$$;
revoke all on function public._ogrenci(text) from public, anon, authenticated;

create or replace function public.giris(p_kod text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('kod', kod, 'takma_ad', takma_ad)
  from public.ogrenciler where kod = upper(trim(p_kod));
$$;

create or replace function public.ilerleme_getir(p_kod text, p_hafta int) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('etkinlik', etkinlik, 'asama', asama, 'xp', xp, 'yildiz', yildiz)), '[]'::json)
  from public.ilerleme where ogrenci_id = public._ogrenci(p_kod) and hafta = p_hafta;
$$;

create or replace function public.etkinlik_kaydet(
  p_kod text, p_hafta int, p_asama int, p_etkinlik text,
  p_baslangic timestamptz, p_bitis timestamptz, p_deneme int, p_dogru_orani numeric,
  p_yardim jsonb, p_yanit jsonb, p_xp int, p_yildiz int
) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_id uuid := public._ogrenci(p_kod);
begin
  if v_id is null then return false; end if;
  insert into public.etkinlik_kayitlari(ogrenci_id, hafta, asama, etkinlik, baslangic, bitis, deneme, dogru_orani, yardim, yanit)
  values (v_id, p_hafta, p_asama, p_etkinlik, p_baslangic, p_bitis, p_deneme, p_dogru_orani, coalesce(p_yardim,'{}'), coalesce(p_yanit,'{}'));
  insert into public.ilerleme(ogrenci_id, hafta, etkinlik, asama, xp, yildiz)
  values (v_id, p_hafta, p_etkinlik, p_asama, greatest(p_xp,0), least(greatest(p_yildiz,0),3))
  on conflict (ogrenci_id, hafta, etkinlik) do update
    set xp = greatest(ilerleme.xp, excluded.xp), yildiz = greatest(ilerleme.yildiz, excluded.yildiz);
  return true;
end $$;

create or replace function public.yazi_kaydet(p_kod text, p_hafta int, p_asama int, p_veri jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_id uuid := public._ogrenci(p_kod);
begin
  if v_id is null then return false; end if;
  insert into public.yazilar(ogrenci_id, hafta, asama, veri) values (v_id, p_hafta, p_asama, p_veri)
  on conflict (ogrenci_id, hafta, asama) do update set veri = excluded.veri, guncelleme = now();
  return true;
end $$;

create or replace function public.yazi_getir(p_kod text, p_hafta int) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('asama', asama, 'veri', veri,
           'ogretmen_puan', ogretmen_puan, 'ogretmen_geri_bildirim', ogretmen_geri_bildirim)), '[]'::json)
  from public.yazilar where ogrenci_id = public._ogrenci(p_kod) and hafta = p_hafta;
$$;

revoke all on function public.giris(text), public.ilerleme_getir(text,int),
  public.etkinlik_kaydet(text,int,int,text,timestamptz,timestamptz,int,numeric,jsonb,jsonb,int,int),
  public.yazi_kaydet(text,int,int,jsonb), public.yazi_getir(text,int) from public;
grant execute on function public.giris(text), public.ilerleme_getir(text,int),
  public.etkinlik_kaydet(text,int,int,text,timestamptz,timestamptz,int,numeric,jsonb,jsonb,int,int),
  public.yazi_kaydet(text,int,int,jsonb), public.yazi_getir(text,int) to anon, authenticated;

-- Hikâye metinleri (telif nedeniyle uygulama dosyalarında değil burada tutulur;
-- yalnızca geçerli öğrenci koduyla okunabilir). Metin ekleme örneği README'de.
create table if not exists public.metinler (
  hafta int not null,
  anahtar text not null,
  veri jsonb not null,   -- baslik, kaynak, gorsel, paragraflar, sozluk
  primary key (hafta, anahtar)
);
alter table public.metinler enable row level security;

create or replace function public.metin_getir(p_kod text, p_hafta int) returns json
language sql stable security definer set search_path = public as $$
  select case when public._ogrenci(p_kod) is null then null
         else coalesce((select json_object_agg(anahtar, veri) from public.metinler where hafta = p_hafta), '{}'::json) end;
$$;
revoke all on function public.metin_getir(text, int) from public;
grant execute on function public.metin_getir(text, int) to anon, authenticated;

-- Deneme öğrencisi (gerçek öğrenciler öğretmen tarafından eklenir)
insert into public.ogrenciler(kod, takma_ad, grup) values ('DENEME1', 'Deneme', 'test')
on conflict (kod) do nothing;
