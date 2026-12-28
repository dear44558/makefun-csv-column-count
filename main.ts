// CSV column count: for each line, count fields separated by commas that
// sit outside double-quoted sections. A double-quote toggles the quoted
// flag wherever it stands, except that a double-quote immediately
// followed by another double-quote while inside quotes consumes both as
// one literal quote and leaves the flag on. LF is the only line end;
// the flag resets at each new line. An empty line has one field.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'fs'

const f = readdirSync('/input')[0]
// Byte-wise scan: comma, double-quote and LF are ASCII and never appear
// inside a multi-byte UTF-8 sequence, so no decoding is needed.
const buf = readFileSync('/input/' + f)
const out = []
let fields = 1
let inQuotes = false
let lineHasBytes = false
for (let i = 0; i < buf.length; i++) {
  const b = buf[i]
  if (b === 0x0a) {
    out.push(fields)
    fields = 1
    inQuotes = false
    lineHasBytes = false
  } else if (b === 0x22) {
    lineHasBytes = true
    if (inQuotes && buf[i + 1] === 0x22) {
      i++ // doubled quote inside quotes: one literal quote, flag stays on
    } else {
      inQuotes = !inQuotes
    }
  } else if (b === 0x2c && !inQuotes) {
    lineHasBytes = true
    fields++
  } else {
    lineHasBytes = true
  }
}
if (lineHasBytes) out.push(fields)
mkdirSync('/output', { recursive: true })
writeFileSync('/output/' + f.replace(/\.in$/, '.out'), out.join('\n') + (out.length ? '\n' : ''))
