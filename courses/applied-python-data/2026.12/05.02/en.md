## Adjust a column without changing the source

The maintenance team found a bias per station. Each row is a time and each column a station. Each column correction applies at all times.

Broadcasting combines a (3, 2) matrix with a (2,) vector. The last dimensions match. A basic array slice can share memory with its source.

:::predict

## Follow each station’s adjustment

Print a new matrix by adding adjust to every row. Preserve matrix. Run the rectangular case to catch an axis swap.

**About that comma**

In `matrix[:, 0]` the first selector takes all rows. The second picks the first column. Predict the result of `matrix[0, :]` and check which stations appear.

:::bike-axis

## Can a slice change the original array?

In tables.py change an element of a NumPy slice and then of a copy. Print the original matrix after each edit. Repeat with a nested list.

:::review
