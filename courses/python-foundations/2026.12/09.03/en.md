## Which Python is running?

Your teammate installed the package successfully. Why would the next run still report `ModuleNotFoundError`? Check whether the interpreter that got the package is the one running the code. A **virtual environment** uses an existing Python installation while keeping the project’s packages separate.

The sys module reports the executable, its version and the environment directory. This panel uses fictional diagnostics. Browser exercises do not install Python on your computer.

:::predict

## Read the diagnostic

In an environment created with venv, `sys.prefix != sys.base_prefix`. Python compares tuples from left to right, so `(3, 10) > (3, 9)`. Text comparison can be misleading.

For this exercise accept only a virtual environment with Python 3.10 or later. On a real machine, use `sys.version_info[:2]` for those two numbers.

:::environment

## Create a local environment

Open a terminal in the folder where you extracted README.md. On Linux or macOS run `python3 -m venv .venv`. On Windows use `py -3 -m venv .venv`. The kit guide shows how to check the version first and run the new interpreter on each system.

Use the interpreter inside .venv to run diagnose.py. Save the output and verify the path before continuing. On a phone, finish the simulation and save the terminal steps for later.

:::review
