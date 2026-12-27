select distinct trip, version, state, cents
from read_csv_auto('trips.csv', header = true)
