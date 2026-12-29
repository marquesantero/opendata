"""D05 · D06 · P06"""
import numpy as np
import pandas as pd


def occupancy(bikes, capacity):
    readings = np.asarray(bikes, dtype=float)
    spaces = np.asarray(capacity, dtype=float)
    assert readings.shape == spaces.shape
    print(readings.shape, readings.dtype, spaces.shape, spaces.dtype)
    mask = np.isfinite(readings) & (spaces > 0)
    out = np.full(readings.shape, np.nan)
    return np.divide(readings, spaces, out=out, where=mask)


def reconcile(directory, trips):
    delta = trips.groupby("station", as_index=False)["change"].sum()
    result = directory.merge(delta, on="station", how="outer", validate="one_to_one",
                             indicator=True)
    if (result["_merge"] == "right_only").any():
        raise ValueError("orphan station")
    result["residual"] = result["closing"] - result["opening"] - result["change"].fillna(0)
    return result.loc[result.residual.isna() | result.residual.ne(0),
                      ["station", "residual"]].sort_values("station")


if __name__ == "__main__":
    bikes, capacity = [2, None, 0, 1], [4, 5, 4, 0]
    expected = [n/c if n is not None and c > 0 else np.nan
                for n, c in zip(bikes, capacity, strict=True)]
    ratios = occupancy(bikes, capacity)
    print(ratios)
    np.testing.assert_allclose(ratios, expected, equal_nan=True)
    matrix = np.array([[1, 2], [2, 3], [3, 4]])
    print(matrix + np.array([1, -1]))
    view = matrix[:, 0]
    copy = view.copy()
    view[0] = 8
    print(matrix)
    copy[0] = 9
    assert matrix[0, 0] == 8

    times = ["2026-11-01T01:30-05:00", "2026-11-01T01:30-04:00", "2026-11-01T04:30-05:00"]
    data = pd.DataFrame({"station": ["007"]*3, "stock": [1, 4, 5]}).astype(
        {"station": "string", "stock": "Int64"})
    data.index = pd.to_datetime(times, utc=True).tz_convert("America/New_York")
    data = data.sort_index()
    data["delta"] = data.stock.diff()
    data["two_rows"] = data.stock.rolling(2, min_periods=1).mean()
    data["two_hours"] = data.stock.rolling("2h", min_periods=1).mean()
    print(data)
    assert data.delta.iloc[1] == -3
    assert data.two_rows.iloc[-1] == 3 and data.two_hours.iloc[-1] == 5

    directory = pd.DataFrame({"station": ["A", "B", "007"], "opening": [3, 1, 2],
                              "closing": pd.array([2, 1, None], dtype="Int64")})
    trips = pd.DataFrame({"station": ["A", "A"], "change": [-1, -1]})
    issues = reconcile(directory, trips)
    print(issues)
    assert issues.station.tolist() == ["007", "A"]
    assert pd.isna(issues.residual.iloc[0]) and issues.residual.iloc[1] == 1
    try:
        reconcile(pd.concat([directory, directory.iloc[:1]]), trips)
    except pd.errors.MergeError:
        print("duplicate · OK")
    else:
        raise AssertionError("validate")
