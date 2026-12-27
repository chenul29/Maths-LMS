-- ============================================================================
-- Seed O/L Mathematics Past Papers (2016 - 2026, Sinhala Medium)
-- Source Credit: Past Papers WiKi (https://pastpapers.wiki) &
--                Department of Examinations, Sri Lanka (doenets.lk)
-- Run this script once in your Supabase SQL Editor.
-- ============================================================================

alter table public.papers
  add column if not exists source_name text,
  add column if not exists source_url text;

insert into public.papers (
  title_si,
  description_si,
  category,
  grade,
  year,
  file_url,
  answer_url,
  source_name,
  source_url,
  is_published
)
values
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2026)',
    'I සහ II කොටස — සිංහල මාධ්‍ය. (මූලාශ්‍රය: Past Papers WiKi / ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව)',
    'past_paper', '11', '2026',
    'https://pastpapers.wiki/2026-ol-maths-past-paper-sinhala-medium/',
    null,
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2025 / 2026)',
    '2025 (2026 පැවති) විභාගයේ I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2025',
    'https://pastpapers.wiki/20252026-o-l-mathematics-past-paper/',
    'https://pastpapers.wiki/20252026-o-l-mathematics-marking-scheme-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2024 / 2025)',
    '2024 (2025 පැවති) විභාගයේ I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2024',
    'https://pastpapers.wiki/20242025-o-l-mathematics-past-paper-in-sinhala-medium/',
    'https://pastpapers.wiki/20242025-o-l-maths-marking-scheme-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2023 / 2024)',
    '2023 (2024 පැවති) විභාගයේ I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2023',
    'https://pastpapers.wiki/20232024-o-l-mathematics-past-paper-in-sinhala-medium/',
    'https://pastpapers.wiki/20232024-o-l-maths-marking-scheme-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2022 / 2023)',
    '2022 (2023 පැවති) විභාගයේ I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2022',
    'https://pastpapers.wiki/20222023-o-l-mathematics-past-paper-and-answers-sinhala-medium/',
    'https://pastpapers.wiki/20222023-o-l-maths-marking-scheme-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2021)',
    'I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2021',
    'https://pastpapers.wiki/2021-o-l-mathematics-past-paper-and-answers-sinhala-medium/',
    'https://pastpapers.wiki/2021-o-l-maths-marking-scheme-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2020)',
    'I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2020',
    'https://pastpapers.wiki/2020-o-l-mathematics-past-paper-sinhala-medium/',
    'https://pastpapers.wiki/2020-o-l-mathematics-marking-scheme-sinhala-medium-2/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2019)',
    'I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2019',
    'https://pastpapers.wiki/2019-o-l-mathematics-past-paper-sinhala-medium/',
    'https://pastpapers.wiki/2019-o-l-mathematics-marking-scheme-in-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2018)',
    'I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2018',
    'https://pastpapers.wiki/2018-o-l-mathematics-past-paper-sinhala-medium/',
    'https://pastpapers.wiki/2018-o-l-mathematics-marking-scheme-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2017)',
    'I සහ II කොටස සහ පිළිතුරු — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2017',
    'https://pastpapers.wiki/2017-o-l-maths-past-paper-and-answers-sinhala-medium/',
    'https://pastpapers.wiki/2017-o-l-maths-past-paper-and-answers-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  ),
  (
    'O/L ගණිතය පසුගිය විභාග ප්‍රශ්න පත්‍රය (2016)',
    'I සහ II කොටස හා ලකුණු ලබා දෙන පටිපාටිය — සිංහල මාධ්‍ය.',
    'past_paper', '11', '2016',
    'https://pastpapers.wiki/2016-o-l-mathematics-past-paper-sinhala-medium/',
    'https://pastpapers.wiki/2016-o-l-maths-past-paper-and-answers-sinhala-medium/',
    'Past Papers WiKi',
    'https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/',
    true
  )
on conflict do nothing;
