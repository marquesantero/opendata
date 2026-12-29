## Can someone else reproduce the run?

The kit uses od-fares, a small teaching dependency supplied with the course. The requirements.txt file requests exactly `od-fares==1.0.0`. The .whl file, called a wheel, contains installable code. A copy of the source is included for inspection.

Use the Python inside .venv with `-m pip install --no-index --find-links wheels -r requirements.txt`. Pip looks in the wheels directory. The guide gives the full commands. Nothing needs to be published.

:::predict

## Compare versions

In the browser, compare the requested version with a list of name and version pairs. Names are already standardized and appear at most once. For this exercise compare the strings exactly.

In the terminal, `-m pip freeze` shows installed versions. Also record your Python version. The pip list alone does not capture the interpreter or operating system.

:::versions

## Hand over the project

Follow the README to create report.json and verify all three counts. Change capacity from five to six and predict the new trip count. Repeat in a second empty folder using the original ZIP.

Hand over short instructions, versions and both outputs. The panel checks your version comparison. Running the kit locally and having someone review it are separate steps.

:::review
