"""Gera fixtures locais para o DuckDB-Wasm. A validação não exige PyArrow."""
from pathlib import Path
import base64, json, sys

root = Path(__file__).resolve().parents[1] / "docs"
out = root / "sql" / "files.js"
names = ("orders.csv", "items.csv", "payments.csv")
files = {name: (root / "caso" / name).read_text(encoding="utf-8") for name in names}
if "--write" in sys.argv:
    import pyarrow as pa
    import pyarrow.csv as csv
    import pyarrow.parquet as pq
    schema = pa.schema([
        ("order_id",pa.int32()),("store_id",pa.string()),("ordered_on",pa.date32()),
        ("amount_brl",pa.decimal128(12,2)),("canceled",pa.int8()),
        ("due_on",pa.date32()),("delivered_on",pa.date32())])
    table=csv.read_csv(root / "caso" / names[0],convert_options=csv.ConvertOptions(column_types=schema))
    assert table.schema==schema and table.column("store_id")[0].as_py()=="007"
    sink=pa.BufferOutputStream()
    pq.write_table(table,sink,compression="snappy",store_schema=False)
    payload=sink.getvalue().to_pybytes()
    assert pq.read_table(pa.BufferReader(payload)).equals(table)
    files["orders.parquet"]=base64.b64encode(payload).decode()
    out.write_text("// Gerado por tools/dados_sql.py\nconst sqlFiles = "+json.dumps(files,indent=2)+"\n",encoding="utf-8")
stored=json.loads(out.read_text().split(" = ",1)[1])
assert all(stored[k]==files[k] for k in names)
data=base64.b64decode(stored["orders.parquet"])
assert data[:4]==data[-4:]==b'PAR1'
print("3 CSVs e Parquet ·",len(data),"bytes")

