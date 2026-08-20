import "./App.css";
import Button from "./compoments/Button";
import Input from "./compoments/Input";
import Output from "./compoments/Output";
import { useEffect, useState } from "react";

const OPERATORS = ["+", "-", "*", "/"];

function App() {
  const [input, setInput] = useState("0");
  const [output, setOutput] = useState("");

  // Used for repeated "=" calculations
  const [lastOperator, setLastOperator] = useState(null);
  const [lastOperand, setLastOperand] = useState(null);

  // Whether the calculator is waiting for a new number
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  // --------------------------------------------------
  // Helper functions
  // --------------------------------------------------

  const isOperator = (value) => {
    return OPERATORS.includes(value);
  };

  const isNumber = (value) => {
    return /^[0-9]+$/.test(value);
  };

  const getLastNumber = (expression) => {
    const match = expression.match(/(?:^|[+\-*/(])(-?\d*\.?\d+)$/);

    return match ? match[1] : null;
  };

  const formatNumber = (number) => {
    if (!Number.isFinite(number)) {
      throw new Error("Invalid number");
    }

    // Remove floating point calculation errors
    const rounded = Number(number.toPrecision(12));

    if (Object.is(rounded, -0)) {
      return "0";
    }

    return String(rounded);
  };

  // --------------------------------------------------
  // Calculator engine
  // --------------------------------------------------

  const calculate = (expression) => {
    const tokens = tokenize(expression);

    if (tokens.length === 0) {
      throw new Error("Empty expression");
    }

    const values = [];
    const operators = [];

    const precedence = {
      "+": 1,
      "-": 1,
      "*": 2,
      "/": 2,
    };

    const applyOperator = () => {
      const operator = operators.pop();

      const right = values.pop();
      const left = values.pop();

      if (
        left === undefined ||
        right === undefined
      ) {
        throw new Error("Invalid expression");
      }

      let result;

      switch (operator) {
        case "+":
          result = left + right;
          break;

        case "-":
          result = left - right;
          break;

        case "*":
          result = left * right;
          break;

        case "/":
          if (right === 0) {
            throw new Error("Division by zero");
          }

          result = left / right;
          break;

        default:
          throw new Error("Unknown operator");
      }

      values.push(result);
    };

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      if (!isNaN(token)) {
        values.push(Number(token));
        continue;
      }

      if (token === "(") {
        operators.push(token);
        continue;
      }

      if (token === ")") {
        while (
          operators.length &&
          operators[operators.length - 1] !== "("
        ) {
          applyOperator();
        }

        if (
          operators.length === 0 ||
          operators[operators.length - 1] !== "("
        ) {
          throw new Error("Mismatched parentheses");
        }

        operators.pop();
        continue;
      }

      if (isOperator(token)) {
        while (
          operators.length &&
          operators[operators.length - 1] !== "(" &&
          precedence[operators[operators.length - 1]] >=
            precedence[token]
        ) {
          applyOperator();
        }

        operators.push(token);
        continue;
      }

      throw new Error("Invalid token");
    }

    while (operators.length) {
      if (operators[operators.length - 1] === "(") {
        throw new Error("Mismatched parentheses");
      }

      applyOperator();
    }

    if (values.length !== 1) {
      throw new Error("Invalid expression");
    }

    return values[0];
  };

  // --------------------------------------------------
  // Tokenizer
  // --------------------------------------------------

  function tokenize(expression) {
    const tokens = [];
    let number = "";

    for (let i = 0; i < expression.length; i++) {
      const char = expression[i];

      // Number / decimal
      if (
        /[0-9.]/.test(char)
      ) {
        number += char;
        continue;
      }

      // Finish current number
      if (number !== "") {
        if (
          number === "." ||
          (number.match(/\./g) || []).length > 1
        ) {
          throw new Error("Invalid number");
        }

        tokens.push(number);
        number = "";
      }

      if (
        isOperator(char) ||
        char === "(" ||
        char === ")"
      ) {
        tokens.push(char);
      } else {
        throw new Error("Invalid character");
      }
    }

    if (number !== "") {
      if (
        number === "." ||
        (number.match(/\./g) || []).length > 1
      ) {
        throw new Error("Invalid number");
      }

      tokens.push(number);
    }

    return normalizeTokens(tokens);
  }

  // --------------------------------------------------
  // Handle unary minus
  // --------------------------------------------------

  function normalizeTokens(tokens) {
    const result = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      if (
        token === "-" &&
        (
          i === 0 ||
          tokens[i - 1] === "(" ||
          isOperator(tokens[i - 1])
        )
      ) {
        const next = tokens[i + 1];

        if (
          next !== undefined &&
          !isOperator(next) &&
          next !== ")"
        ) {
          result.push(`-${next}`);
          i++;
          continue;
        }
      }

      result.push(token);
    }

    return result;
  }

  // --------------------------------------------------
  // Number input
  // --------------------------------------------------

  const handleNumber = (value) => {
    if (input === "Error" || waitingForOperand) {
      setInput(value === "." ? "0." : value);
      setWaitingForOperand(false);
      return;
    }

    if (value === "00") {
      if (input === "0") {
        return;
      }

      const lastNumber = getLastNumber(input);

      if (lastNumber === "0") {
        return;
      }

      setInput(input + "00");
      return;
    }

    if (value === ".") {
      const lastNumber = getLastNumber(input);

      if (lastNumber?.includes(".")) {
        return;
      }

      if (
        input === "0" ||
        isOperator(input.slice(-1)) ||
        input.endsWith("(")
      ) {
        setInput(input + "0.");
        return;
      }

      setInput(input + ".");
      return;
    }

    // Remove leading zero
    if (input === "0") {
      setInput(value);
      return;
    }

    const lastNumber = getLastNumber(input);

    if (lastNumber === "0") {
      const beforeLast = input.slice(
        0,
        input.length - 1
      );

      if (
        beforeLast === "" ||
        isOperator(beforeLast.slice(-1)) ||
        beforeLast.endsWith("(")
      ) {
        setInput(beforeLast + value);
        return;
      }
    }

    setInput(input + value);
  };

  // --------------------------------------------------
  // Operator input
  // --------------------------------------------------

  const handleOperator = (operator) => {
    if (input === "Error") {
      setInput("0" + operator);
      setWaitingForOperand(true);
      return;
    }

    // If previous operation was completed
    if (waitingForOperand) {
      setInput(input + operator);
      setWaitingForOperand(false);
      return;
    }

    // Replace previous operator
    if (isOperator(input.slice(-1))) {
      setInput(input.slice(0, -1) + operator);
      return;
    }

    // Prevent operator after "("
    if (input.endsWith("(")) {
      if (operator === "-") {
        setInput(input + operator);
      }

      return;
    }

    setInput(input + operator);
  };

  // --------------------------------------------------
  // Parentheses
  // --------------------------------------------------

  const handleParenthesis = (value) => {
    if (input === "Error") {
      setInput(value === "(" ? "(" : "0");
      return;
    }

    if (value === "(") {
      if (
        input === "0" &&
        !input.includes(".")
      ) {
        setInput("(");
        return;
      }

      const last = input.slice(-1);

      if (
        isNumber(last) ||
        last === ")" ||
        last === "."
      ) {
        setInput(input + "*(");
      } else {
        setInput(input + "(");
      }

      return;
    }

    // ")"
    const openCount =
      (input.match(/\(/g) || []).length;

    const closeCount =
      (input.match(/\)/g) || []).length;

    if (openCount <= closeCount) {
      return;
    }

    const last = input.slice(-1);

    if (
      isOperator(last) ||
      last === "(" ||
      last === "."
    ) {
      return;
    }

    setInput(input + ")");
  };

  // --------------------------------------------------
  // Percentage
  // --------------------------------------------------

  const handlePercentage = () => {
    if (
      input === "Error" ||
      isOperator(input.slice(-1))
    ) {
      return;
    }

    const match = input.match(
      /(-?\d*\.?\d+)(?!.*\d)/
    );

    if (!match) {
      return;
    }

    const number = Number(match[1]);
    const percentage = number / 100;

    setInput(
      input.slice(0, match.index) +
        formatNumber(percentage)
    );
  };

  // --------------------------------------------------
  // Plus / Minus
  // --------------------------------------------------

  const handleSign = () => {
    if (
      input === "Error" ||
      input === "0"
    ) {
      return;
    }

    const match = input.match(
      /(-?\d*\.?\d+)$/
    );

    if (!match) {
      return;
    }

    const number = match[1];

    const changed =
      number.startsWith("-")
        ? number.slice(1)
        : "-" + number;

    setInput(
      input.slice(
        0,
        input.length - number.length
      ) + changed
    );
  };

  // --------------------------------------------------
  // Equals
  // --------------------------------------------------

  const handleEquals = () => {
    try {
      let expression = input;

      // Remove trailing operator
      if (isOperator(expression.slice(-1))) {
        expression = expression.slice(0, -1);
      }

      // Complete unmatched parentheses
      const openCount =
        (expression.match(/\(/g) || []).length;

      const closeCount =
        (expression.match(/\)/g) || []).length;

      if (openCount > closeCount) {
        expression += ")".repeat(
          openCount - closeCount
        );
      }

      const result = calculate(expression);

      const formattedResult =
        formatNumber(result);

      setOutput(expression + " =");
      setInput(formattedResult);

      // Save operation for repeated "="
      const match = expression.match(
        /(-?\d*\.?\d+)([+\-*/])(-?\d*\.?\d+)$/
      );

      if (match) {
        setLastOperator(match[2]);
        setLastOperand(Number(match[3]));
      } else {
        setLastOperator(null);
        setLastOperand(null);
      }

      setWaitingForOperand(true);
    } catch (error) {
      setOutput(input + " =");
      setInput("Error");

      setLastOperator(null);
      setLastOperand(null);
      setWaitingForOperand(true);
    }
  };

  // --------------------------------------------------
  // Repeated equals
  // --------------------------------------------------

  const handleRepeatedEquals = () => {
    if (
      lastOperator === null ||
      lastOperand === null
    ) {
      handleEquals();
      return;
    }

    try {
      const current = Number(input);

      let result;

      switch (lastOperator) {
        case "+":
          result = current + lastOperand;
          break;

        case "-":
          result = current - lastOperand;
          break;

        case "*":
          result = current * lastOperand;
          break;

        case "/":
          if (lastOperand === 0) {
            throw new Error("Division by zero");
          }

          result = current / lastOperand;
          break;

        default:
          throw new Error("Invalid operator");
      }

      setOutput(
        `${formatNumber(current)} ${lastOperator} ${formatNumber(lastOperand)} =`
      );

      setInput(formatNumber(result));
      setWaitingForOperand(true);
    } catch {
      setOutput(input + " =");
      setInput("Error");
    }
  };

  // --------------------------------------------------
  // Backspace
  // --------------------------------------------------

  const handleBackspace = () => {
    if (input === "Error") {
      setInput("0");
      setOutput("");
      setWaitingForOperand(false);
      return;
    }

    if (waitingForOperand) {
      setInput("0");
      setOutput("");
      setWaitingForOperand(false);
      return;
    }

    if (input.length <= 1) {
      setInput("0");
      return;
    }

    const newInput = input.slice(0, -1);

    if (
      newInput === "-" ||
      newInput === ""
    ) {
      setInput("0");
    } else {
      setInput(newInput);
    }
  };

  // --------------------------------------------------
  // Main button handler
  // --------------------------------------------------

  const clickEventHandling = (value) => {
    // Clear
    if (value === "C") {
      setInput("0");
      setOutput("");
      setLastOperator(null);
      setLastOperand(null);
      setWaitingForOperand(false);
      return;
    }

    // Backspace
    if (value === "Back") {
      handleBackspace();
      return;
    }

    // Numbers
    if (
      isNumber(value) ||
      value === "." ||
      value === "00"
    ) {
      handleNumber(value);
      return;
    }

    // Operators
    if (isOperator(value)) {
      handleOperator(value);
      return;
    }

    // Parentheses
    if (
      value === "(" ||
      value === ")"
    ) {
      handleParenthesis(value);
      return;
    }

    // Percentage
    if (value === "%") {
      handlePercentage();
      return;
    }

    // Sign
    if (value === "+/-") {
      handleSign();
      return;
    }

    // Equals
    if (value === "=") {
      if (waitingForOperand) {
        handleRepeatedEquals();
      } else {
        handleEquals();
      }
    }
  };

  // --------------------------------------------------
  // Keyboard support
  // --------------------------------------------------

  useEffect(() => {
    const handleKeyboard = (event) => {
      const key = event.key;

      if (/^[0-9]$/.test(key)) {
        event.preventDefault();
        clickEventHandling(key);
        return;
      }

      if (
        key === "+" ||
        key === "-" ||
        key === "*" ||
        key === "/"
      ) {
        event.preventDefault();
        clickEventHandling(key);
        return;
      }

      if (key === ".") {
        event.preventDefault();
        clickEventHandling(".");
        return;
      }

      if (key === "Enter" || key === "=") {
        event.preventDefault();
        clickEventHandling("=");
        return;
      }

      if (key === "Backspace") {
        event.preventDefault();
        clickEventHandling("Back");
        return;
      }

      if (key === "Escape" || key === "Delete") {
        event.preventDefault();
        clickEventHandling("C");
        return;
      }

      if (key === "%") {
        event.preventDefault();
        clickEventHandling("%");
        return;
      }

      if (key === "(" || key === ")") {
        event.preventDefault();
        clickEventHandling(key);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyboard
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyboard
      );
    };
  });

  return (
    <div className="container">
      <div className="calculator_frame">
        <Output output={output} />

        <Input input={input} />

        <Button
          clickEventHandling={
            clickEventHandling
          }
        />
      </div>
    </div>
  );
}

export default App;