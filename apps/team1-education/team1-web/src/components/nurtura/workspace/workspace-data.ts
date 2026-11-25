export const SAGE = {
  accent: "var(--sage-deep)",
  soft: "var(--sage)",
  ink: "var(--ink)",
};

export const LEARNING_MODE_LABELS = {
  video: "Video",
  image: "Image",
  audio: "Audio",
  interactive: "Interactive",
  text: "Text",
};

export const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () =>
      reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });

export const HISTORY = [
  {
    id: "h1",
    t: "Quadratic factoring",
    d: "today",
    tag: "Algebra",
    problem: "Solve for x:  3x² − 12x + 9 = 0",
    steps: [
      {
        phase: "understand",
        label: "Understand",
        content:
          "A quadratic — three terms, x², x, and a constant. We are finding the values of x that make it equal zero.",
      },
      {
        phase: "break down",
        label: "Break Down",
        content:
          "Factor out the common 3 first:\n  3(x² − 4x + 3) = 0\nNow inside: two numbers that multiply to 3 and sum to −4 → that's −1 and −3.",
      },
      {
        phase: "solve",
        label: "Solve",
        content:
          "3(x − 1)(x − 3) = 0\nx − 1 = 0  →  x = 1\nx − 3 = 0  →  x = 3",
      },
      {
        phase: "check",
        label: "Check",
        content:
          "Plug back in:\n3(1)² − 12(1) + 9 = 3 − 12 + 9 = 0 ✓\n3(3)² − 12(3) + 9 = 27 − 36 + 9 = 0 ✓",
      },
      {
        phase: "practice",
        label: "Practice",
        content: "Try the same shape with new numbers:  2x² − 10x + 12 = 0",
      },
    ],
  },
  {
    id: "h2",
    t: "Trig identities",
    d: "2d ago",
    tag: "Trigonometry",
    problem: "Prove: sin²θ + cos²θ = 1",
    steps: [
      {
        phase: "understand",
        label: "Understand",
        content:
          "The Pythagorean identity. Comes straight from the unit circle: any point (cos θ, sin θ) sits on a circle of radius 1.",
      },
      {
        phase: "break down",
        label: "Break Down",
        content:
          "Pythagoras on a right triangle inscribed in the unit circle:\n  x² + y² = r²\nWith r = 1 and (x, y) = (cos θ, sin θ).",
      },
      {
        phase: "solve",
        label: "Solve",
        content:
          "Substitute:\n  cos²θ + sin²θ = 1²\n  cos²θ + sin²θ = 1   ∎",
      },
      {
        phase: "check",
        label: "Check",
        content: "θ = 30°: sin = 0.5, cos ≈ 0.866\n0.25 + 0.75 = 1.0 ✓",
      },
      {
        phase: "practice",
        label: "Practice",
        content: "Now derive: 1 + tan²θ = sec²θ",
      },
    ],
  },
  {
    id: "h3",
    t: "Limits & continuity",
    d: "5d ago",
    tag: "Calculus",
    problem: "Evaluate:  lim x→2  (x² − 4) / (x − 2)",
    steps: [
      {
        phase: "understand",
        label: "Understand",
        content:
          "Direct substitution gives 0/0 — indeterminate. We need to simplify before taking the limit.",
      },
      {
        phase: "break down",
        label: "Break Down",
        content:
          "Numerator factors:\n  x² − 4 = (x − 2)(x + 2)\nThe (x − 2) cancels with the denominator.",
      },
      {
        phase: "solve",
        label: "Solve",
        content:
          "lim x→2  (x − 2)(x + 2) / (x − 2)\n= lim x→2  (x + 2)\n= 2 + 2 = 4",
      },
      {
        phase: "check",
        label: "Check",
        content:
          "Try x = 1.99 → (3.9601 − 4) / (−0.01) = 3.99 ≈ 4 ✓\nx = 2.01 → 4.01 ≈ 4 ✓",
      },
      {
        phase: "practice",
        label: "Practice",
        content: "Try:  lim x→3  (x² − 9) / (x − 3)",
      },
    ],
  },
  {
    id: "h4",
    t: "Vector projection",
    d: "1w ago",
    tag: "Linear Algebra",
    problem: "Project a = (3, 4) onto b = (1, 0).",
    steps: [
      {
        phase: "understand",
        label: "Understand",
        content:
          "Projection drops a \"shadow\" of a onto the line of b. The result lies along b.",
      },
      {
        phase: "break down",
        label: "Break Down",
        content:
          "Formula:  proj_b(a) = (a · b / |b|²) b\nDot product  a · b = 3·1 + 4·0 = 3\n|b|² = 1",
      },
      {
        phase: "solve",
        label: "Solve",
        content: "proj_b(a) = (3 / 1) · (1, 0) = (3, 0)",
      },
      {
        phase: "check",
        label: "Check",
        content: "Visually: (3, 4)'s shadow onto the x-axis is (3, 0). ✓",
      },
      {
        phase: "practice",
        label: "Practice",
        content: "Project (2, 5) onto (1, 1).",
      },
    ],
  },
  {
    id: "h5",
    t: "Logarithm rules",
    d: "2w ago",
    tag: "Algebra",
    problem: "Simplify:  log₂(8) + log₂(4) − log₂(2)",
    steps: [
      {
        phase: "understand",
        label: "Understand",
        content:
          "Three log terms, same base. We can combine using the product and quotient rules.",
      },
      {
        phase: "break down",
        label: "Break Down",
        content:
          "log_b(x) + log_b(y) = log_b(xy)\nlog_b(x) − log_b(y) = log_b(x/y)",
      },
      {
        phase: "solve",
        label: "Solve",
        content: "log₂(8 · 4 / 2) = log₂(16) = 4",
      },
      {
        phase: "check",
        label: "Check",
        content: "2⁴ = 16  ✓",
      },
      {
        phase: "practice",
        label: "Practice",
        content: "Simplify:  log₃(27) + log₃(9) − log₃(3)",
      },
    ],
  },
];

export const chipButtonStyle = {
  background: "transparent",
  border: "1px dashed var(--line)",
  borderRadius: 999,
  padding: "6px 12px",
  cursor: "pointer",
  fontSize: 12,
  color: "var(--ink-soft)",
  fontFamily: "inherit",
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
};
