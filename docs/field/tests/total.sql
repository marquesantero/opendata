-- A smoke test for this six-row teaching fixture, never a release decision.
select sum(cents) as total from {{ ref('active') }}
having coalesce(sum(cents), 0) <> 2400
