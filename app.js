const examples = {
  c: `int sumPairs(int n) {
    int total = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            total++;
        }
    }
    return total;
}`,
  cpp: `int findValue(vector<int>& values, int target) {
    for (int i = 0; i < values.size(); i++) {
        if (values[i] == target) return i;
    }
    return -1;
}`,
  python: `def print_pairs(items):
    for i in range(len(items)):
        for j in range(len(items)):
            print(items[i], items[j])`,
  java: `int sum(int[] values) {
    int total = 0;
    for (int value : values) {
        total += value;
    }
    return total;
}`
};

const language = document.querySelector("#language");
const editor = document.querySelector("#code-input");
const analyzeButton = document.querySelector("#analyze-button");
const errorMessage = document.querySelector("#error-message");
const results = document.querySelector("#results");
const charCount = document.querySelector("#char-count");

function updateCount() {
  charCount.textContent = `${editor.value.length.toLocaleString()} characters`;
}
editor.addEventListener("input", updateCount);
updateCount();

document.querySelector("#load-example").addEventListener("click", () => {
  editor.value = examples[language.value];
  updateCount();
  errorMessage.textContent = "";
  results.hidden = true;
});

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/gm, " ")
    .replace(/^\s*#(?!include|define|pragma).*$/gm, " ");
}

function estimate(code) {
  const clean = stripComments(code);
  const lines = clean.split("\n");
  const loopLines = lines.filter(line => /\b(for|while)\s*\(|\bfor\s+\w+\s+in\b/.test(line));
  const loopCount = loopLines.length;
  const hasRecursion = /\b([A-Za-z_]\w*)\s*\([^;]*\)[\s\S]*?\b\1\s*\(/.test(clean);
  const hasLogLoop = /(?:i\s*\*=\s*2|i\s*<<=\s*1|i\s*\/=\s*2|n\s*>>=\s*1|\/=\s*2)/.test(clean);
  const hasLinearLoop = /(?:i\+\+|\+\+i|i\s*\+=\s*1|i\s*=\s*i\s*\+\s*1|range\s*\(|\.length|\.size\s*\(\))/.test(clean);
  const nestedDepth = Math.min(4, Math.max(0, loopCount - 1));
  let time = "O(1)";
  const reasons = [];

  if (loopCount >= 2) {
    time = hasLogLoop ? "O(n log n)" : nestedDepth >= 2 ? "O(n³) or higher" : "O(n²)";
    reasons.push(`Detected ${loopCount} loop statements. Nested loops commonly multiply iteration counts; inspect their bounds to confirm the exact order.`);
  } else if (loopCount === 1) {
    time = hasLogLoop ? "O(log n)" : hasLinearLoop ? "O(n)" : "O(n) (likely)";
    reasons.push("Detected a loop. A loop that advances through an input-sized range is commonly linear.");
  } else {
    reasons.push("No common for/while loop pattern was detected.");
  }

  if (hasRecursion) {
    time = time === "O(1)" ? "Recursive (inspect recurrence)" : `${time} + recursion`;
    reasons.push("A possible recursive self-call was detected. The recurrence and number of recursive branches are needed for a reliable bound.");
  }
  if (loopCount > 0 && /\bbreak\b|\breturn\b/.test(clean)) {
    reasons.push("An early exit appears in the code; worst-case complexity may still depend on the full loop bound.");
  }

  const allocation = /\b(new\s+\w+\s*\[|malloc\s*\(|calloc\s*\(|realloc\s*\(|Array\s*\(|\[\s*None\s*\]|\[\s*0\s*\]\s*\*)/.test(clean);
  const collection = /\b(vector|ArrayList|LinkedList|HashMap|HashSet|List|Map|Set)\s*<|\b(list|dict|set)\s*\(/.test(clean);
  let space = allocation || collection ? "O(n) (possible)" : "O(1)";
  const spaceReason = allocation || collection
    ? "A dynamic allocation or collection declaration was detected. Its size may depend on the input."
    : "No clear input-sized auxiliary allocation was detected; fixed local variables generally use constant extra space.";
  if (allocation || collection) reasons.push("A dynamic allocation or collection pattern was found; verify whether its capacity grows with the input.");

  if (!hasLinearLoop && loopCount === 1 && !hasLogLoop) {
    reasons.push("The loop increment or bound was not recognized, so the time estimate is approximate.");
  }
  if (clean.length > 12000) reasons.push("The snippet is large; consider analyzing one function at a time for clearer results.");

  return { time, space, spaceReason, reasons };
}

analyzeButton.addEventListener("click", () => {
  const code = editor.value.trim();
  errorMessage.textContent = "";
  results.hidden = true;
  if (!code) {
    errorMessage.textContent = "Please paste a code snippet before analyzing.";
    editor.focus();
    return;
  }
  if (code.length > 30000) {
    errorMessage.textContent = "Please keep the snippet under 30,000 characters.";
    return;
  }
  try {
    const report = estimate(code);
    document.querySelector("#time-result").textContent = report.time;
    document.querySelector("#space-result").textContent = report.space;
    document.querySelector("#time-reason").textContent = report.reasons[0];
    document.querySelector("#space-reason").textContent = report.spaceReason;
    const list = document.querySelector("#reason-list");
    list.replaceChildren();
    report.reasons.forEach(reason => {
      const item = document.createElement("li");
      item.textContent = reason;
      list.append(item);
    });
    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    errorMessage.textContent = "The snippet could not be analyzed. Please check the input and try again.";
  }
});