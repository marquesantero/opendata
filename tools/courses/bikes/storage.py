"""D07 · D08"""
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq
import polars as pl

SCHEMA = pa.schema([pa.field("month", pa.string(), nullable=False),
                    pa.field("trip", pa.int32(), nullable=False),
                    pa.field("station", pa.string(), nullable=False),
                    pa.field("bikes", pa.int16()), pa.field("note", pa.string())])


def normalize(rows):
    accepted, rejects = [], []
    for i, x in enumerate(rows, 1):
        if isinstance(x, str) and x.isascii() and x.isdigit():
            x = int(x)
        if x is None or type(x) is int and 0 <= x <= 32767:
            accepted.append(x)
        else:
            rejects.append(i)
    return accepted, rejects


def run(root):
    may = [0, 2, 4]
    june, bad = normalize(["03", None, "x", "0"])
    print("06", june, bad)
    assert bad == [3]
    table = pa.Table.from_pydict({"month": ["05"]*3+["06"]*3, "trip": range(6),
                                  "station": ["007", "A", "B"]*2, "bikes": may+june,
                                  "note": ["bike"]*6}, schema=SCHEMA)
    for codec in ("NONE", "zstd"):
        file = root / (codec+".parquet")
        pq.write_table(table, file, compression=codec, row_group_size=3)
        meta = pq.ParquetFile(file)
        print(codec, file.stat().st_size, meta.num_row_groups, meta.schema_arrow)
        assert meta.read(columns=["bikes"]).equals(table.select(["bikes"]))
        assert meta.read().equals(table)
    for key in ("month", "trip"):
        folder = root / key
        pq.write_to_dataset(table, folder, partition_cols=[key])
        count = len(list(folder.rglob("*.parquet")))
        print(key, count)
        assert count == len(table[key].unique())

    def query(frame):
        return (frame.filter((pl.col("month") == "06") & (pl.col("bikes") == 0))
                .select("station").unique().sort("station"))

    plan = query(pl.scan_parquet(file))
    print(plan.explain(optimized=True))
    result = plan.collect()
    print(result)
    assert result.equals(query(pl.read_parquet(file)))
    pdf = pd.read_parquet(file, dtype_backend="pyarrow").sort_values("trip")
    subset = pdf.loc[(pdf.month == "06") & (pdf.bikes == 0), "station"]
    assert sorted(set(subset)) == result["station"].to_list() == ["B"]
    other = pl.read_parquet(file).sort("trip")
    assert other["bikes"].dtype == pl.Int16 and str(pdf.bikes.dtype) == "int16[pyarrow]"
    assert other["bikes"].is_null().to_list() == pdf.bikes.isna().tolist()
    np.testing.assert_allclose(other["bikes"].to_numpy()/4,
                               pdf.bikes.to_numpy(dtype=float, na_value=np.nan)/4,
                               atol=1e-9, rtol=0, equal_nan=True)


if __name__ == "__main__":
    with TemporaryDirectory() as directory:
        run(Path(directory))
