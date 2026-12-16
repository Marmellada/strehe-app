begin;

alter table public.lead_offers drop constraint lead_offers_term_months_check;
alter table public.lead_offers add constraint lead_offers_term_months_check check (
  selected_term_months in (6, 12) or
  (selected_term_months = 1 and selected_package in ('essential_check', 'care_plus'))
);

-- Preserve existing rows, including on unrelated changes. Enforce the canonical
-- Arrival Ready term and cap for new agreements and changes to service dates.
create function public.check_arrival_ready_term() returns trigger
language plpgsql set search_path = pg_catalog as $$
begin
  if new.package_id is distinct from 'e0000000-0000-4000-a000-000000000004'::uuid then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.package_id is not distinct from old.package_id
    and new.start_date is not distinct from old.start_date
    and new.end_date is not distinct from old.end_date
    and new.home_refresh_allowance is not distinct from old.home_refresh_allowance then
    return new;
  end if;
  if new.start_date is null or new.end_date is null or not (
    (new.end_date = (new.start_date + interval '6 months')::date - 1 and new.home_refresh_allowance <= 1)
    or (new.end_date = (new.start_date + interval '12 months')::date - 1 and new.home_refresh_allowance <= 2)
  ) then
    raise exception 'Invalid Arrival Ready duration or Home Refresh allowance' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger subscriptions_arrival_ready_term
before insert or update of package_id, start_date, end_date, home_refresh_allowance on public.subscriptions
for each row execute function public.check_arrival_ready_term();

commit;
