export * from "./code-editor-themes"

/** Font size limits (px) of the HTML compiler editor. */
export const HTML_COMPILER_FONT_SIZE_MIN = 10;
export const HTML_COMPILER_FONT_SIZE_MAX = 40;

/** The editor takes between these two shares (%) of the editor/result split, so neither pane can be dragged away. */
export const HTML_COMPILER_SPLIT_MIN = 15;
export const HTML_COMPILER_SPLIT_MAX = 85;

/** The code a first visit starts with (and an emptied editor gets back). */
export const HTML_COMPILER_STARTER_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Hello</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      display: grid;
      place-items: center;
      min-height: 100vh;
      margin: 0;
      background: #f1f5f9;
    }
    button {
      padding: 10px 20px;
      border: 0;
      border-radius: 8px;
      background: #2563eb;
      color: white;
      font-size: 16px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <main>
    <h1 id="title">Hello, world!</h1>
    <button id="btn">Click me</button>
  </main>
  <script>
    let clicks = 0;
    document.getElementById("btn").addEventListener("click", () => {
      clicks++;
      document.getElementById("title").textContent = \`Clicked \${clicks} times\`;
    });
  </script>
</body>
</html>
`
