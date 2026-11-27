-- Koala's welcome gift is now the handmade pastry ("Χειροποίητες ζύμες"), not
-- the cinnamon roll, which left Koala's catalog (Dimos, 27 Nov 2026). The id is
-- the seed's stable one (scripts/generate-seed.ts: md5('koala:reward:<id>')).
-- Only Koala's project has this brand and reward: everywhere else this changes
-- nothing. data/koala/rewards.json (welcome_reward) says the same for new projects.
update public.brands
set config = config || jsonb_build_object(
  'welcome',
  coalesce(config -> 'welcome', '{}'::jsonb) || jsonb_build_object('rewardId', md5('koala:reward:handmade-pie')::uuid::text)
)
where slug = 'koala'
  and exists (select 1 from public.rewards where id = md5('koala:reward:handmade-pie')::uuid);
