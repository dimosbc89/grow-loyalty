-- Reward points set by hand (v0.9, docs/program-spec.md §4): a brand can give
-- a reward its own base points (the first tier's price) instead of the ones
-- worked out from the shelf price. Higher tiers still get the tier discount.
-- false: base_cost follows the shelf price (packages/core rewardBaseCost());
-- true: base_cost was typed in the back office and a new shelf price keeps it.
alter table public.rewards
  add column base_cost_fixed boolean not null default false;
