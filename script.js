const display = document.getElementById("display");
const historyBox = document.getElementById("history");
const resultBox = document.getElementById("result");

let angleMode = "DEG";
let history = [];

function add(value) {
  if (display.value === "Error") display.value = "";
  display.value += value;
}

function clearAll() {
  display.value = "";
  historyBox.textContent = "";
  resultBox.textContent = "";
}

function del() {
  display.value = display.value.slice(0, -1);
}

function toggleAngle() {
  angleMode = angleMode === "DEG" ? "RAD" : "DEG";
  document.getElementById("angle").textContent = angleMode;
}

function clearHistory() {
  history = [];
  historyBox.textContent = "";
}

function solve(input) {
  const clean = input.replace(/\s/g, "");
  const tokens = clean.match(/(?:\d+\.?\d*|\.\d+)|π|e|[()+\-*/%^]/g);

  if (!tokens || tokens.join("") !== clean) {
    throw new Error("Invalid expression");
  }

  let pos = 0;

  function primary() {
    const token = tokens[pos++];

    if (token === "(") {
      const value = expression();
      if (tokens[pos++] !== ")") throw new Error();
      return value;
    }

    if (token === "π") return Math.PI;
    if (token === "e") return Math.E;

    const value = Number(token);
    if (!Number.isFinite(value)) throw new Error();

    return value;
  }

  function power() {
    let value = primary();

    if (tokens[pos] === "^") {
      pos++;
      value = value ** unary();
    }

    return value;
  }

  function unary() {
    if (tokens[pos] === "-") {
      pos++;
      return -unary();
    }

    if (tokens[pos] === "+") {
      pos++;
      return unary();
    }

    return power();
  }

  function term() {
    let value = unary();

    while (["*", "/", "%"].includes(tokens[pos])) {
      const op = tokens[pos++];

      if (op === "*") value *= unary();
      if (op === "/") value /= unary();
      if (op === "%") value %= unary();
    }

    return value;
  }

  function expression() {
    let value = term();

    while (tokens[pos] === "+" || tokens[pos] === "-") {
      const op = tokens[pos++];

      if (op === "+") value += term();
      else value -= term();
    }

    return value;
  }

  const answer = expression();

  if (pos !== tokens.length) throw new Error();

  return answer;
}

function showResult(answer) {
  if (!Number.isFinite(answer)) {
    display.value = "Error";
    resultBox.textContent = "";
    return;
  }

  const formatted = Number(answer.toPrecision(12));

  history.push(display.value + " = " + formatted);
  historyBox.textContent = display.value + " =";
  resultBox.textContent = formatted;
  display.value = String(formatted);
}

function calculate() {
  try {
    showResult(solve(display.value));
  } catch {
    display.value = "Error";
    resultBox.textContent = "";
  }
}

function scientific(type) {
  const value = Number(display.value);

  if (!display.value || !Number.isFinite(value)) return;

  const angle = angleMode === "DEG"
    ? value * Math.PI / 180
    : value;

  let answer;

  switch (type) {
    case "sin":
      answer = Math.sin(angle);
      break;
    case "cos":
      answer = Math.cos(angle);
      break;
    case "tan":
      answer = Math.cos(angle) === 0
        ? NaN : Math.tan(angle);
      break;
    case "sqrt":
      answer = Math.sqrt(value);
      break;
    case "square":
      answer = value ** 2;
      break;
    case "log":
      answer = Math.log10(value);
      break;
    case "ln":
      answer = Math.log(value);
      break;
    default:
      return;
  }

  showResult(answer);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("Service Worker error:", error));
  });
}
