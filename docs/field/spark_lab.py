"""Run with spark-submit --master 'local[2]' spark_lab.py in the extracted kit."""
from pathlib import Path
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("OpenDataTrips").config("spark.sql.shuffle.partitions", "2").getOrCreate()
try:
    source = spark.read.option("header", True).schema(
        "trip string, version int, state string, cents long"
    ).csv(str(Path("trips.csv").resolve()))
    source.dropDuplicates().createOrReplaceTempView("events")
    conflicts = spark.sql("SELECT trip, version FROM events GROUP BY trip, version HAVING COUNT(*) > 1")
    if conflicts.take(1):
        raise ValueError("conflict")
    result = spark.sql("""
        WITH ranked AS (
          SELECT *, ROW_NUMBER() OVER(PARTITION BY trip ORDER BY version DESC) AS pos
          FROM events
        )
        SELECT trip, cents FROM ranked WHERE pos = 1 AND state = 'CLOSED'
    """)
    result.explain(mode="formatted")
    result.write.mode("errorifexists").parquet("active_trips")
    print("ACTIVE CENTS", spark.read.parquet("active_trips").groupBy().sum("cents").first()[0])
finally:
    spark.stop()
