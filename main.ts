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
// splitlines surprises, one pass over the file, answers flushed in
// chunks so a 500,000-line file never builds one giant string by +=.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const COMMA = 0x2c;
const QUOTE = 0x22;
const LF = 0x0a;

function countFields(buf) {
  const chunks = [];
  let chunk = '';
  let fields = 1; // current line's field count so far
  let inQuotes = false;
  let lastLf = -1; // index of the most recent LF; -1 before the first
  const n = buf.length;
  for (let i = 0; i < n; i++) {
    const b = buf[i];
    if (b === COMMA) {
      if (!inQuotes) fields++;
    } else if (b === QUOTE) {
      if (inQuotes && buf[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: one literal quote, flag stays on
      } else {
        inQuotes = !inQuotes;
      }
    } else if (b === LF) {
      chunk += fields + '\n';
      if (chunk.length >= 65536) {
        chunks.push(chunk);
        chunk = '';
      }
      fields = 1;
      inQuotes = false;
      lastLf = i;
    }
    // every other byte is an ordinary character and changes nothing
  }
  // Defensive: the contract says every line ends with an LF, so bytes
  // after the last LF should not occur; if they do, still answer for
  // that final line. An empty file has no lines and no output.
  if (lastLf < n - 1) chunk += fields + '\n';
  chunks.push(chunk);
  return chunks.join('');
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const name = readdirSync(inputDir).find((n) => n.endsWith('.in'));
  if (!name) throw new Error('no .in file in input directory');
  const text = countFields(readFileSync(join(inputDir, name)));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), text);
}

main();
