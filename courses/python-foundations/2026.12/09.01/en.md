## Where does Python look for a module?

Eleven passengers need to cross. The boat seats five per trip. The crew wants to separate the trip calculation from the printed report.

Where does `trips` come from? Trace `from counter.policy import trips` back through the kit. Inside `counter`, the file `policy.py` defines the function. That file is a **module**. The folder, which also contains `__init__.py`, groups modules into a **package** called `counter`.

:::predict

## Fix the import

Run the broken example first. Read the name on the last line. The standard library includes `math`. Its `ceil` function rounds up. A calculation of 2.2 trips means three departures.

Fix the module name. With `import math`, call `math.ceil(...)`. If you import just the function, use `ceil(...)`. Capacity is positive here.

:::imports

## Organize the project directory

Download and extract the kit once. All four lessons use the same folder. Open README.md in a text editor. Find trips and the file that calls it. Just read them for now.

On first import, Python looks in locations configured for the interpreter, including the project directory in a typical -m run. What could go wrong if you named your file csv.py?

:::review
