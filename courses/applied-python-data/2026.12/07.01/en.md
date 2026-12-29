## June arrived as text

May sent integer stock. June sent "03", null and even "x". If you ignore conversion errors, how will you tell genuine gaps from loss?

A schema declares types and nullable fields. Here the column accepts integers from 0 to 32767 and nulls. Also convert strings containing only ASCII digits within that range.

:::predict

## Separate missing and invalid values

Print two lists, accepted values in input order including None, and rejected positions starting at 1. Reject booleans.

**Read the contract**

In `pa.field("bikes", pa.int16())` the type allows negative values. Our business rule forbids them. Add −1 to the batch and identify which check enforces that distinction.

:::bike-schema

## Check what made it into Parquet

Open the schema in storage.py. Try writing raw June values. Then write the normalized column and compare null and rejection counts.

:::review
