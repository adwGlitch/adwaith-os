import { describe, expect, it } from "vitest";
import { evaluateExpression } from "./eval";

describe("safe calculator expression evaluator", () => {
  it("evaluates arithmetic, precedence, parentheses, and unary signs", () => {
    expect(evaluateExpression("2 + 3 * 4")).toBe(14);
    expect(evaluateExpression("(2 + 3) * 4")).toBe(20);
    expect(evaluateExpression("10 - 3 - 2")).toBe(5);
    expect(evaluateExpression("2 ^ 3 ^ 2")).toBe(512);
    expect(evaluateExpression("-5 + 8")).toBe(3);
  });

  it("evaluates scientific functions in deg and rad modes", () => {
    expect(evaluateExpression("sin(90)", "deg")).toBe(1);
    expect(evaluateExpression("cos(0)", "deg")).toBe(1);
    expect(evaluateExpression("sqrt(81)")).toBe(9);
    expect(evaluateExpression("log(100)")).toBe(2);
    expect(evaluateExpression("ln(e)")).toBe(1);
    expect(evaluateExpression("sin(pi/2)", "rad")).toBe(1);
  });

  it("rejects division by zero, invalid domains, and malformed input safely", () => {
    expect(() => evaluateExpression("10 / 0")).toThrow(/divide by zero/i);
    expect(() => evaluateExpression("sqrt(-4)")).toThrow(/negative/i);
    expect(() => evaluateExpression("ln(0)")).toThrow(/domain/i);
    expect(() => evaluateExpression("(2 + 3")).toThrow(/parenthesis/i);
    expect(() => evaluateExpression("alert(1)")).toThrow(/Unknown function/i);
  });
});
