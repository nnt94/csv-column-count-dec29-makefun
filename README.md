# CSV Column Count

![make.fun competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)
![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/nnt94/csv-column-count-dec29-makefun/rank.svg)
![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/nnt94/csv-column-count-dec29-makefun/reward.svg)

Entry for the make.fun competition
[First to pass: CSV column count](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78).

`main.ts` (plain JavaScript, Node.js 22) reads the single `.in` file in the
input directory and writes one integer per input line to the matching `.out`
file: the number of CSV fields on that line, one more than its commas outside
double-quoted sections. A double-quote toggles the quoted flag wherever it
stands, except a doubled double-quote inside a quoted section, which is one
literal quote and leaves the flag on. An empty line has one field. Lines end
at LF only.

## License

MIT — see [LICENSE](LICENSE).
