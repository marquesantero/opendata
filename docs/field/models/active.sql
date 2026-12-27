with latest as (
  select *, row_number() over (partition by trip order by version desc) as position
  from {{ ref('stg_events') }}
)
select trip, cents from latest where position = 1 and state = 'CLOSED'
