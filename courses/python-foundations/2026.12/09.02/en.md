## Import without printing

A colleague imports the trip function to prepare a quote. A report appears before she even calls the function. An unconditional call to main at the bottom of the file explains the surprise.

How can the file tell whether your colleague imported it or ran it directly? Check `__name__`. Python sets it to `"__main__"` in the program’s entry point and to the module’s name on import.

:::predict

## Decide when to call main

Keep the definitions available in both cases. Put only the main call under `if __name__ == "__main__":`. Indent that call four spaces.

The panel simulates these two values of __name__. The direct variable identifies the case. Use the special name in the program. At the end the check calls the calculation and prints the number, even in the import case.

:::entry

## Run as a package

Find __main__.py and the dot before policy in the kit. Why do the instructions run `python -m counter` from the folder containing counter? You will test this after preparing the environment.

:::review
