# Connect the contact form

The form uses `@supabase/supabase-js` and inserts into `public.contact_inquiries`. It needs a Supabase project, a URL, and a **publishable key**. The publishable key is included in browser code by Vite, so database access must stay restricted by the grants and row-level security policy below. Never place a `service_role` or secret key in a `VITE_` variable or in this website.

## Configure locally

1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the Supabase project.
3. Run `npm run dev` to view the website, or `npm run build` to create the production files in `dist/`.
4. Add the same two public values to the hosting provider's build environment before publishing.

Without these values, the form stays editable and submitting prepares an email to `info@dynamicgeek.net`. Vite embeds `VITE_` values at build time, so Hostinger must provide them when it builds the site; adding them only after a static build will leave the email fallback active.

## Create the write-only table

Run this SQL in the Supabase SQL Editor. It stores the inquiry so the studio can follow up. Anonymous visitors can insert a valid inquiry; they cannot read, update, or delete submitted rows through the Data API.

```sql
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (char_length(btrim(email)) between 3 and 254),
  business_name text check (business_name is null or char_length(business_name) <= 150),
  service text not null check (service in (
    'Website for my business',
    'Website refresh',
    'Software or product idea',
    'Something else'
  )),
  message text not null check (char_length(btrim(message)) between 12 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists contact_inquiries_created_at_idx
  on public.contact_inquiries (created_at desc);

alter table public.contact_inquiries enable row level security;

revoke all on table public.contact_inquiries from anon, authenticated;
grant insert on table public.contact_inquiries to anon;

drop policy if exists "Public can send an inquiry" on public.contact_inquiries;
create policy "Public can send an inquiry"
  on public.contact_inquiries
  for insert
  to anon
  with check (
    char_length(btrim(name)) between 1 and 100
    and char_length(btrim(email)) between 3 and 254
    and (business_name is null or char_length(business_name) <= 150)
    and service in (
      'Website for my business',
      'Website refresh',
      'Software or product idea',
      'Something else'
    )
    and char_length(btrim(message)) between 12 and 4000
  );
```

There is intentionally no public `SELECT` policy or `SELECT` grant. Read submissions from the Supabase dashboard or a secured administrative interface. The form includes a basic honeypot; before significant public traffic, add server-verified CAPTCHA or another abuse control because client-side checks cannot prevent automated submissions.
