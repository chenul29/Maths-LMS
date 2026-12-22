# සංකල්ප ගණිතය — O/L Mathematics LMS (සිංහල)

Next.js + React + TypeScript + Tailwind CSS + Supabase මගින් ගොඩනගන ලද සම්පූර්ණ සිංහල මාධ්‍ය O/L ගණිත ඉගෙනුම් කළමනාකරණ පද්ධතිය (Mobile-First).

## 1. Local Setup

```bash
npm install
npm run dev
```

## 2. Supabase සම්බන්ධ කිරීම

1. Supabase Dashboard එකේ නව project එකක් සාදන්න.
2. **SQL Editor** වෙත ගොස් [`supabase/schema.sql`](./supabase/schema.sql) ගොනුවේ ඇති SQL කේතය ධාවනය කරන්න.
3. `.env.example` ගොනුව `.env.local` ලෙස copy කර ඔබේ Supabase API යතුරු ඇතුළත් කරන්න:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Admin ගිණුමක් සෑදීමට `/register` හරහා ගිණුමක් සාදා, Supabase SQL Editor එකේ පහත query එක ධාවනය කරන්න:

```sql
update public.profiles
set role = 'admin'
where mobile_number = '0771234567';
```

## 3. පිටු (Routes)

- `/` — මුල් පිටුව (Hero, Quick Learn YouTube වීඩියෝ, ගුරුතුමා පිළිබඳව, සම්බන්ධ වන්න)
- `/register` — ශිෂ්‍ය ලියාපදිංචිය (නම, ජංගම දුරකථන අංකය, O/L වර්ෂය, මුරපදය)
- `/login` — ශිෂ්‍ය පිවිසුම (ජංගම දුරකථන අංකය + මුරපදය)
- `/dashboard` — ශිෂ්‍ය වීඩියෝ පාඩම් පුවරුව
- `/admin` — ගුරු / පරිපාලක පුවරුව (වීඩියෝ පාඩම්, ඒකක, සිසුන්)
