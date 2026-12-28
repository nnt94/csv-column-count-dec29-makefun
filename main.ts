// CSV column count: one field count per input line.
//
// The scanner, taken to the letter:
//   - A double-quote toggles the in-quotes flag wherever it stands,
//     EXCEPT a double-quote immediately followed by another double-quote
//     while inside quotes: both are consumed as one literal quote and
//     the flag stays on.
//   - A comma while the flag is off ends the current field, so the field
//     count of a line is one more than its outside-quote commas. An
//     empty line has one field.
//   - A line ends at an LF and nowhere else; the flag resets every line.
//     Every line, the last one too, ends with an LF, and no further line
//     follows it (a file whose last line is empty ends in two LFs).
//   - Only U+002C and U+0022 mean anything; backslash, single quote,
//     semicolon, tab, look-alike commas/quotes of other scripts, BOM and
//     NUL are ordinary characters.
//
// The scan runs on raw bytes: comma (0x2C), double-quote (0x22) and LF
// (0x0A) are ASCII, and every byte of a multi-byte UTF-8 sequence is
// >= 0x80, so no other character can alias one of them. No decoding, no
// splitlines surprises, one pass over the file.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const COMMA = 0x2c;
const QUOTE = 0x22;
const LF = 0x0a;

function countFieldsPerLine(buf) {
  const out = [];
  let fields = 1; // current line's field count so far
  let inQuotes = false;
  let lineHasBytes = false; // any byte seen since the last LF
  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === LF) {
      out.push(fields);
      fields = 1;
      inQuotes = false;
      lineHasBytes = false;
    } else if (b === QUOTE) {
      lineHasBytes = true;
      if (inQuotes && buf[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: one literal quote, flag stays on
      } else {
        inQuotes = !inQuotes;
      }
    } else if (b === COMMA) {
      lineHasBytes = true;
      if (!inQuotes) fields++;
    } else {
      lineHasBytes = true;
    }
  }
  // Defensive: the contract says every line ends with an LF, so a final
  // line without one should not occur; if it does, still answer for it.
  // An empty file has no lines and produces no output.
  if (lineHasBytes) out.push(fields);
  return out;
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const name = readdirSync(inputDir).find((n) => n.endsWith('.in'));
  if (!name) throw new Error('no .in file in input directory');
  const counts = countFieldsPerLine(readFileSync(join(inputDir, name)));
  mkdirSync(outputDir, { recursive: true });
  const text = counts.length === 0 ? '' : counts.join('\n') + '\n';
  writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), text);
}

main();
