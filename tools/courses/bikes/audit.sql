SELECT day, COUNT(*) AS stations, SUM(received) AS readings,
       SUM(zeros) AS zeros, SUM(decision='HOLD') AS held
FROM daily
GROUP BY day
ORDER BY day;
