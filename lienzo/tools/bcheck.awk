{
  line = $0
  n = length(line)
  for (i = 1; i <= n; i++) {
    c = substr(line, i, 1)
    d = (i < n) ? substr(line, i+1, 1) : ""
    if (inblock) { if (c == "*" && d == "/") { inblock = 0; i++ } continue }
    if (instr) {
      if (esc) { esc = 0; continue }
      if (c == "\\") { esc = 1; continue }
      if (c == quote) instr = 0
      continue
    }
    if (inre) {
      if (esc) { esc = 0; continue }
      if (c == "\\") { esc = 1; continue }
      if (c == "[") incls = 1
      else if (c == "]") incls = 0
      else if (c == "/" && !incls) { inre = 0; regexdone = 1 }
      continue
    }
    if (c == "/" && d == "/") break
    if (c == "/" && d == "*") { inblock = 1; i++; continue }
    if (c == "\"" || c == "'") { instr = 1; quote = c; continue }
    if (c == "/") {
      # decide regex vs division by previous significant char
      if (prev == "" || index("(,=:[!&|?{};~+-*%<>", prev) > 0) {
        inre = 1; incls = 0; regexdone = 0; continue
      }
    }
    if (c == "(" || c == "[" || c == "{") stack[++sp] = c
    else if (c == ")" || c == "]" || c == "}") {
      if (sp == 0) { printf "%s:%d extra closing %s\n", FILENAME, FNR, c; errs++ }
      else {
        o = stack[sp--]
        if ((o == "(" && c != ")") || (o == "[" && c != "]") || (o == "{" && c != "}")) { printf "%s:%d mismatch %s vs %s\n", FILENAME, FNR, o, c; errs++ }
      }
    }
    if (c != " " && c != "\t" && c != "\r") prev = c
  }
  if (instr) { printf "%s:%d unterminated string\n", FILENAME, FNR; instr = 0; errs++ }
  if (inre) { printf "%s:%d unterminated regex\n", FILENAME, FNR; inre = 0; errs++ }
}
END {
  if (inblock) { printf "%s unterminated block comment\n", FILENAME; errs++ }
  if (sp > 0) { printf "%s unclosed: ", FILENAME; for (k=1;k<=sp;k++) printf "%s", stack[k]; printf "\n"; errs++ }
  if (!errs) printf "%s OK\n", FILENAME
}
