import { useState } from "react";

/* ---------------- VALIDATION ---------------- */
const isOperator = (c) => "+-*/".includes(c);

const isValidExpression = (exp) => {
  if (!exp) return false;

  let balance = 0;
  let prev = "";

  for (let ch of exp) {
    if (ch === "(") balance++;
    if (ch === ")") balance--;

    if (balance < 0) return false;

    if (isOperator(ch) && isOperator(prev)) return false;

    prev = ch;
  }

  if (balance !== 0) return false;
  if (isOperator(exp[0]) || isOperator(exp[exp.length - 1])) return false;

  return true;
};

/* ---------------- PARSER WITH PARENTHESES ---------------- */
const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };

const applyOp = (a, b, op) => {
  a = parseFloat(a);
  b = parseFloat(b);
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return b === 0 ? "Error" : a / b;
};

const evaluateExpression = (exp) => {
  const values = [];
  const ops = [];
  let num = "";

  const processOp = () => {
    const b = values.pop();
    const a = values.pop();
    const op = ops.pop();
    values.push(applyOp(a, b, op));
  };

  for (let ch of exp) {
    if (!isNaN(ch) || ch === ".") {
      num += ch;
    } else {
      if (num) {
        values.push(num);
        num = "";
      }

      if (ch === "(") {
        ops.push(ch);
      } else if (ch === ")") {
        while (ops.length && ops[ops.length - 1] !== "(") {
          processOp();
        }
        ops.pop(); // remove '('
      } else {
        while (
          ops.length &&
          ops[ops.length - 1] !== "(" &&
          precedence[ops[ops.length - 1]] >= precedence[ch]
        ) {
          processOp();
        }
        ops.push(ch);
      }
    }
  }

  if (num) values.push(num);

  while (ops.length) processOp();

  return values[0];
};

/* ---------------- COMPONENT ---------------- */
export default function Calculator() {
  const [value, setValue] = useState("");
  const [history, setHistory] = useState([]);
  const [theme, setTheme] = useState("dark");

  const handleInput = (e) => setValue(e.target.value);
  const handleButton = (char) => setValue((p) => p + char);

  const calculate = () => {
    if (!isValidExpression(value)) {
      setValue("Invalid");
      return;
    }

    const result = evaluateExpression(value);
    if (result === "Error") {
      setValue("Error");
      return;
    }

    setHistory((h) => [{ exp: value, res: result }, ...h]);
    setValue(result.toString());
  };

  return (
    <div className={`app ${theme}`}>
      <button className="theme-btn" onClick={() =>
        setTheme(theme === "dark" ? "light" : "dark")
      }>
        {theme === "dark" ? "☀ Light" : "🌙 Dark"}
      </button>

      <div style={{ display: "flex", gap: "20px" }}>
        {/* Calculator */}
        <div className="calculator">
          <input
            className="display"
            value={value}
            onChange={handleInput}
            placeholder="0"
          />

          <div className="buttons">
  {[
    "C", "+/-", "%", "/",
    "7", "8", "9", "*",
    "4", "5", "6", "-",
    "1", "2", "3", "+",
    "0", "()", ".", "="
  ].map((btn) => {
    if (btn === "=") {
      return (
        <button key={btn} className="equals" onClick={calculate}>
          =
        </button>
      );
    }

    if (btn === "C") {
      return (
        <button key={btn} className="clear" onClick={() => setValue("")}>
          C
        </button>
      );
    }

    if (btn === "+/-") {
      return (
        <button
          key={btn}
          className="operator"
          onClick={() =>
            setValue((v) =>
              v.startsWith("-") ? v.slice(1) : "-" + v
            )
          }
        >
          +/-
        </button>
      );
    }

    if (btn === "%") {
      return (
        <button
          key={btn}
          className="operator"
          onClick={() => setValue((v) => v + "/100")}
        >
          %
        </button>
      );
    }

    if (btn === "()") {
      return (
        <button
          key={btn}
          onClick={() => setValue((v) => v + "()")}
        >
          ()
        </button>
      );
    }

    if ("/*-+".includes(btn)) {
      return (
        <button
          key={btn}
          className="operator"
          onClick={() => setValue((v) => v + btn)}
        >
          {btn === "*" ? "×" : btn === "/" ? "÷" : btn}
        </button>
      );
    }

    return (
      <button key={btn} onClick={() => setValue((v) => v + btn)}>
        {btn}
      </button>
    );
  })}
</div>

        </div>

        {/* History */}
        <div className="history">
          <h4>History</h4>
          {history.length === 0 && <p>No history</p>}
          {history.map((h, i) => (
            <div key={i} onClick={() => setValue(h.exp)}>
              <small>{h.exp}</small>
              <div>= {h.res}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
