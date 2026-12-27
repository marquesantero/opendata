select trip, version from {{ ref('stg_events') }}
group by trip, version having count(*) > 1
