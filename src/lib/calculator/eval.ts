/**
 * Safe recursive-descent arithmetic & scientific expression evaluator.
 * ZERO `eval` or `Function` usage.
 */
export type AngleMode = "deg" | "rad";

interface Token {
  kind: "num" | "op" | "id" | "lparen" | "rparen";
  val: string;
}

function tokenize(input: string): Token[] {
  const s = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi");
  const out: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let buf = "";
      while (i < s.length && /[0-9.]/.test(s[i])) buf += s[i++];
      if ((buf.match(/\./g) ?? []).length > 1 || buf === ".") throw new Error("Invalid number");
      out.push({ kind: "num", val: buf });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let buf = "";
      while (i < s.length && /[a-zA-Z]/.test(s[i])) buf += s[i++];
      out.push({ kind: "id", val: buf.toLowerCase() });
      continue;
    }
    if (ch === "(") {
      out.push({ kind: "lparen", val: ch });
      i++;
      continue;
    }
    if (ch === ")") {
      out.push({ kind: "rparen", val: ch });
      i++;
      continue;
    }
    if ("+-*/%^".includes(ch)) {
      out.push({ kind: "op", val: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected symbol "${ch}"`);
  }
  return out;
}

export function evaluateExpression(expr: string, angle: AngleMode = "deg"): number {
  const trimmed = expr.trim();
  if (!trimmed) throw new Error("Empty expression");
  const tokens = tokenize(trimmed);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (x: number) => (angle === "deg" ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angle === "deg" ? (x * 180) / Math.PI : x);

  function parseExpr(): number {
    let left = parseTerm();
    while (peek()?.kind === "op" && (peek()!.val === "+" || peek()!.val === "-")) {
      const op = consume().val;
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.kind === "op" && (peek()!.val === "*" || peek()!.val === "/" || peek()!.val === "%")) {
      const op = consume().val;
      const right = parsePower();
      if (op === "*") left *= right;
      else if (op === "/") {
        if (right === 0) throw new Error("Cannot divide by zero");
        left /= right;
      } else {
        if (right === 0) throw new Error("Cannot modulo by zero");
        left %= right;
      }
    }
    return left;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (peek()?.kind === "op" && peek()!.val === "^") {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.kind === "op" && peek()!.val === "-") {
      consume();
      return -parseUnary();
    }
    if (peek()?.kind === "op" && peek()!.val === "+") {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error("Unexpected end of expression");
    if (t.kind === "num") {
      consume();
      return Number(t.val);
    }
    if (t.kind === "lparen") {
      consume();
      const v = parseExpr();
      if (peek()?.kind !== "rparen") throw new Error("Missing closing parenthesis");
      consume();
      return v;
    }
    if (t.kind === "id") {
      consume();
      if (t.val === "pi") return Math.PI;
      if (t.val === "e") return Math.E;
      if (peek()?.kind !== "lparen") throw new Error(`Expected "(" after ${t.val}`);
      consume();
      const arg = parseExpr();
      if (peek()?.kind !== "rparen") throw new Error("Missing closing parenthesis");
      consume();
      switch (t.val) {
        case "sin": return Math.sin(toRad(arg));
        case "cos": return Math.cos(toRad(arg));
        case "tan": return Math.tan(toRad(arg));
        case "asin": return fromRad(Math.asin(arg));
        case "acos": return fromRad(Math.acos(arg));
        case "atan": return fromRad(Math.atan(arg));
        case "sqrt":
          if (arg < 0) throw new Error("Square root of negative number");
          return Math.sqrt(arg);
        case "ln":
          if (arg <= 0) throw new Error("Logarithm domain error");
          return Math.log(arg);
        case "log":
          if (arg <= 0) throw new Error("Logarithm domain error");
          return Math.log10(arg);
        default:
          throw new Error(`Unknown function "${t.val}"`);
      }
    }
    throw new Error(`Unexpected token "${t.val}"`);
  }

  const result = parseExpr();
  if (pos !== tokens.length) throw new Error("Unexpected trailing input");
  if (!Number.isFinite(result)) throw new Error("Result is out of range");
  return Number(result.toPrecision(12));
}
