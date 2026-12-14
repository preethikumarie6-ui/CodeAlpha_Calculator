
const display = document.getElementById("display");
const expressionDisplay = document.getElementById("expression");
const buttons = document.querySelectorAll(".key");

let expression = "";
let justCalculated = false;

// UPDATE DISPLAY

function updateDisplay() {
    display.textContent = expression || "0";

    if (!expression) {
        expressionDisplay.textContent = "";
        return;
    }

    try {
        const result = calculate(expression);

        expressionDisplay.textContent =
            Number.isFinite(result)
                ? "= " + formatNumber(result)
                : "";
    } catch {
        expressionDisplay.textContent = "";
    }
}

// FORMAT NUMBERS

function formatNumber(number) {
    if (!Number.isFinite(number)) return "Error";

    return Number(number.toPrecision(12)).toString();
}

// SAFE CALCULATION PARSER

function calculate(input) {
    const tokens = input.match(
        /\d*\.?\d+|[+\-*/%()]|\s+/g
    );

    if (!tokens || tokens.join("").replace(/\s/g, "") !== input.replace(/\s/g, "")) {
        throw new Error("Invalid expression");
    }

    const values = tokens.filter(token => !/^\s+$/.test(token));

    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (
            values[position] === "+" ||
            values[position] === "-"
        ) {
            const operator = values[position++];

            const right = parseTerm();

            value = operator === "+"
                ? value + right
                : value - right;
        }

        return value;
    }

    function parseTerm() {
        let value = parseUnary();

        while (
            values[position] === "*" ||
            values[position] === "/"
        ) {
            const operator = values[position++];

            const right = parseUnary();

            if (operator === "/" && right === 0) {
                throw new Error("Division by zero");
            }

            value = operator === "*"
                ? value * right
                : value / right;
        }

        return value;
    }

    function parseUnary() {
        if (values[position] === "-") {
            position++;
            return -parseUnary();
        }

        if (values[position] === "+") {
            position++;
            return parseUnary();
        }

        return parsePostfix();
    }

    function parsePostfix() {
        let value = parsePrimary();

        while (values[position] === "%") {
            position++;
            value /= 100;
        }

        return value;
    }

    function parsePrimary() {
        const token = values[position++];

        if (token === "(") {
            const value = parseExpression();

            if (values[position++] !== ")") {
                throw new Error("Invalid brackets");
            }

            return value;
        }

        if (!token || !/^\d*\.?\d+$/.test(token)) {
            throw new Error("Invalid number");
        }

        return Number(token);
    }

    const result = parseExpression();

    if (position !== values.length || !Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    return result;
}

// ADD VALUES TO DISPLAY

function appendValue(value) {

    if (justCalculated) {
        if (/[0-9.]/.test(value)) {
            expression = "";
        }

        justCalculated = false;
    }

    const operators = ["+", "-", "*", "/"];

    const lastChar = expression.slice(-1);

    // Prevent multiple decimal points in one number

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/%()]/).pop();

        if (currentNumber.includes(".")) return;

        if (currentNumber === "") {
            expression += "0";
        }
    }

    // Prevent invalid consecutive operators

    if (operators.includes(value)) {

        if (expression === "" && value !== "-") return;

        if (operators.includes(lastChar)) {

            if (value === "-" && lastChar !== "-") {
                expression += value;
            } else {
                expression = expression.slice(0, -1) + value;
            }

            updateDisplay();
            return;
        }

        if (lastChar === "") return;
    }

    if (value === "%" && (!/[0-9)]$/.test(expression))) return;

    expression += value;

    updateDisplay();
}

// CLEAR DISPLAY

function clearCalculator() {
    expression = "";
    expressionDisplay.textContent = "";
    display.textContent = "0";
    justCalculated = false;
}

// DELETE LAST CHARACTER

function deleteLast() {
    if (justCalculated) {
        clearCalculator();
        return;
    }

    expression = expression.slice(0, -1);
    updateDisplay();
}

// CALCULATE RESULT

function showResult() {
    if (!expression) return;

    try {
        const result = calculate(expression);

        expressionDisplay.textContent = expression + " =";
        expression = formatNumber(result);

        display.textContent = expression;
        justCalculated = true;

    } catch (error) {

        display.textContent =
            error.message === "Division by zero"
                ? "Cannot divide by 0"
                : "Invalid Input";

        expressionDisplay.textContent = "";
        expression = "";
        justCalculated = true;
    }
}

// BUTTON CLICK EVENTS

buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.dataset.value;
        const action = button.dataset.action;

        if (action === "clear") {
            clearCalculator();
        }

        else if (action === "delete") {
            deleteLast();
        }

        else if (action === "calculate") {
            showResult();
        }

        else if (value) {
            appendValue(value);
        }

    });

});

// KEYBOARD SUPPORT

document.addEventListener("keydown", event => {

    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        appendValue(key);
    }

    else if (["+", "-", "*", "/", "%"].includes(key)) {
        appendValue(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        showResult();
    }

    else if (key === "Backspace") {
        deleteLast();
    }

    else if (key === "Escape") {
        clearCalculator();
    }

});