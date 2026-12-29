## Where does Python look for a module?

Eleven passengers need to cross. The boat seats five per trip. The crew wants to separate the trip calculation from the printed report.

A Python .py file can serve as a **module**. A **package** groups modules under a common name. In the kit, the counter folder contains __init__.py and a module called policy.py. The statement `from counter.policy import trips` imports the calculation.

:::predict

## Fix the import

Run the broken example first. Read the name on the last line. The standard library includes `math`. Its `ceil` function rounds up. A calculation of 2.2 trips means three departures.

Fix the module name. With `import math`, call `math.ceil(...)`. If you import just the function, use `ceil(...)`. Capacity is positive here.

:::imports

## Organize the project directory

Download and extract the kit once. All four lessons use the same folder. Open README.md in a text editor. Find trips and the file that calls it. Just read them for now.

On first import, Python looks in locations configured for the interpreter, including the project directory in a typical -m run. What could go wrong if you named your file csv.py?

:::review
