// dev-server-setup.js
// Minimal dev server middleware for local visual editing (sanitized, no telemetry, no git calls)

const fs = require("fs");
const path = require("path");
const express = require("express");

// Root inside which editing is allowed (adjust if your project layout differs)
const PROJECT_ROOT = path.resolve(__dirname, "../.."); // adjust as needed
const ALLOWED_EDIT_ROOT = path.join(PROJECT_ROOT, "src");

// Require an API key via environment variable to enable edit endpoint
const API_KEY = process.env.DEV_API_KEY || null;

function isAllowedOrigin(origin) {
  // For local dev we allow localhost and 127.0.0.1
  if (!origin) return false;
  return !!origin.match(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/);
}

function safeNormalizeAndCheck(targetPath) {
  const normalized = path.normalize(targetPath);
  if (!normalized.startsWith(ALLOWED_EDIT_ROOT)) return { ok: false, reason: "Path outside allowed root" };
  if (normalized.includes("node_modules") || normalized.includes(`${path.sep}public${path.sep}`) || normalized.includes(`${path.sep}.git${path.sep}`)) {
    return { ok: false, reason: "Editing restricted directories is not allowed" };
  }
  return { ok: true, normalized };
}

function setupDevServer(config) {
  config.setupMiddlewares = (middlewares, devServer) => {
    if (!devServer) throw new Error("webpack-dev-server not provided");

    const app = devServer.app;
    app.use(express.json({ limit: "1mb" }));

    // Simple health check
    app.get("/ping", (req, res) => {
      res.json({ status: "ok", time: new Date().toISOString() });
    });

    // Edit-file endpoint (REQUIRES API_KEY to be set in environment)
    app.post("/edit-file", (req, res) => {
      // CORS: allow localhost origins when present
      const origin = req.get("Origin");
      if (origin && isAllowedOrigin(origin)) {
        res.header("Access-Control-Allow-Origin", origin);
        res.header("Access-Control-Allow-Headers", "Content-Type, x-api-key");
      }

      // API key protection
      const key = req.get("x-api-key");
      if (!API_KEY) {
        return res.status(403).json({ error: "Edit endpoint disabled on this server (no DEV_API_KEY set)." });
      }
      if (!key || key !== API_KEY) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { changes } = req.body;
      if (!changes || !Array.isArray(changes) || changes.length === 0) {
        return res.status(400).json({ error: "No changes provided" });
      }

      const edits = [];
      const rejectedChanges = [];

      try {
        // Group changes by fileName (basename without extension)
        const changesByFile = {};
        changes.forEach((c) => {
          if (!c || !c.fileName) return;
          if (!changesByFile[c.fileName]) changesByFile[c.fileName] = [];
          changesByFile[c.fileName].push(c);
        });

        Object.entries(changesByFile).forEach(([fileName, fileChanges]) => {
          // Find file within ALLOWED_EDIT_ROOT recursively
          function findFileRecursive(dir, filename) {
            try {
              const items = fs.readdirSync(dir, { withFileTypes: true });
              for (const item of items) {
                const fullPath = path.join(dir, item.name);
                if (item.isDirectory()) {
                  // skip certain directories for safety
                  if (["node_modules", "public", ".git", "build", "dist", "coverage"].includes(item.name)) continue;
                  const found = findFileRecursive(fullPath, filename);
                  if (found) return found;
                } else if (item.isFile()) {
                  const base = item.name.replace(/\.(js|jsx|ts|tsx)$/, "");
                  if (base === filename) return fullPath;
                }
              }
            } catch (err) {
              // ignore
            }
            return null;
          }

          let targetFile = findFileRecursive(ALLOWED_EDIT_ROOT, fileName);
          if (!targetFile) {
            // fallback: create under components folder as <fileName>.js
            targetFile = path.join(ALLOWED_EDIT_ROOT, "components", `${fileName}.js`);
          }

          const check = safeNormalizeAndCheck(targetFile);
          if (!check.ok) {
            rejectedChanges.push({ fileName, reason: check.reason });
            return;
          }

          if (!fs.existsSync(targetFile)) {
            // create directories if needed
            fs.mkdirSync(path.dirname(targetFile), { recursive: true });
            fs.writeFileSync(targetFile, "", "utf8");
          }

          // Read file content
          const currentContent = fs.readFileSync(targetFile, "utf8");

          // If Babel libraries are available and we have JSX/AST-style changes,
          // attempt AST-based edits. Otherwise, we fall back to simple text updates.
          let updatedContent = currentContent;
          let usedAst = false;

          try {
            const parser = require("@babel/parser");
            const traverse = require("@babel/traverse").default;
            const generate = require("@babel/generator").default;
            const t = require("@babel/types");

            // parse
            const ast = parser.parse(currentContent, { sourceType: "module", plugins: ["jsx", "typescript"] });

            // For simplicity: process changes that specify a lineNumber and a type of 'textContent' or 'className' or 'content'
            const changesByLine = {};
            fileChanges.forEach((ch) => {
              if (!changesByLine[ch.lineNumber]) changesByLine[ch.lineNumber] = [];
              changesByLine[ch.lineNumber].push(ch);
            });

            traverse(ast, {
              JSXOpeningElement(path) {
                const lineNumber = path.node.loc?.start?.line;
                if (!lineNumber) return;
                const changesAtLine = changesByLine[lineNumber];
                if (!changesAtLine) return;

                const elementName = path.node.name && path.node.name.name ? path.node.name.name : null;

                changesAtLine.forEach((change) => {
                  if (change.type === "className" && typeof change.className === "string") {
                    // find or add className attribute
                    let attr = path.node.attributes.find((a) => t.isJSXAttribute(a) && a.name.name === "className");
                    const oldValue = attr?.value?.value || "";
                    if (attr) {
                      attr.value = t.stringLiteral(change.className);
                    } else {
                      path.node.attributes.push(t.jsxAttribute(t.jsxIdentifier("className"), t.stringLiteral(change.className)));
                    }
                    edits.push({ file: path.relative(PROJECT_ROOT, targetFile), line: lineNumber, element: elementName, type: "className", old: oldValue, new: change.className });
                  } else if (change.type === "textContent" && typeof change.textContent === "string") {
                    const parent = path.parentPath;
                    if (parent && parent.isJSXElement()) {
                      const children = parent.node.children || [];
                      // find first non-empty text node
                      let textNode = children.find((c) => t.isJSXText(c) && c.value.trim().length > 0);
                      if (textNode) {
                        const oldText = textNode.value;
                        textNode.value = change.textContent;
                        edits.push({ file: path.relative(PROJECT_ROOT, targetFile), line: lineNumber, element: elementName, type: "textContent", old: oldText, new: change.textContent });
                      } else {
                        // Insert new text node
                        const newTextNode = t.jsxText(change.textContent);
                        parent.node.children.unshift(newTextNode);
                        edits.push({ file: path.relative(PROJECT_ROOT, targetFile), line: lineNumber, element: elementName, type: "textContent", old: "", new: change.textContent });
                      }
                    }
                  } else if (change.type === "content" && typeof change.content === "string") {
                    // Replace inner content with parsed JSX snippet if possible
                    try {
                      const wrapper = parser.parseExpression(`(<div>${change.content}</div>)`, { plugins: ["jsx"] });
                      const newChildren = wrapper.children || wrapper.expression && wrapper.expression.children ? (wrapper.children || wrapper.expression.children) : null;
                      const parent = path.parentPath;
                      if (parent && parent.isJSXElement() && newChildren) {
                        parent.node.children = newChildren;
                        edits.push({ file: path.relative(PROJECT_ROOT, targetFile), line: lineNumber, element: elementName, type: "content", old: "", new: change.content });
                      }
                    } catch (err) {
                      // fallback to text replacement later
                      rejectedChanges.push({ fileName, reason: "Failed to parse JSX content change, skipped AST replacement" });
                    }
                  } else {
                    rejectedChanges.push({ fileName, reason: "Unsupported change type or missing fields", change });
                  }
                });

                // mark processed
                delete changesByLine[lineNumber];
              }
            });

            // generate new code
            const gen = generate(ast, { retainLines: true, comments: true });
            updatedContent = gen.code;
            usedAst = true;
          } catch (astErr) {
            // Babel not available or AST processing failed — fallback to simple text edits
            // We'll handle simple textContent changes by replacing the first occurrence of an old snippet if provided
            fileChanges.forEach((change) => {
              if (change.type === "textContent" && change.selector && change.textContent) {
                // naive find-and-replace using selector lines (best-effort)
                const search = change.selector;
                const replacement = change.textContent;
                if (updatedContent.includes(search)) {
                  updatedContent = updatedContent.replace(search, replacement);
                  edits.push({ file: path.relative(PROJECT_ROOT, targetFile), element: search, type: "textContent", old: search, new: replacement });
                } else {
                  rejectedChanges.push({ fileName, reason: "Selector not found for fallback text replacement", selector: change.selector });
                }
              } else {
                rejectedChanges.push({ fileName, reason: "AST not available and change requires AST processing", change });
              }
            });
          }

          // Backup and write
          const backup = `${targetFile}.backup`;
          try {
            if (fs.existsSync(targetFile)) {
              fs.copyFileSync(targetFile, backup);
            }
            fs.writeFileSync(targetFile, updatedContent, "utf8");
            // remove backup after success
            if (fs.existsSync(backup)) fs.unlinkSync(backup);
          } catch (writeErr) {
            // attempt to restore
            if (fs.existsSync(backup)) fs.copyFileSync(backup, targetFile);
            throw writeErr;
          }
        });

        const response = { status: "ok", edits, rejectedChanges };
        res.json(response);
      } catch (err) {
        res.status(500).json({ error: err.message || String(err) });
      }
    });

    // CORS preflight for edit-file
    app.options("/edit-file", (req, res) => {
      const origin = req.get("Origin");
      if (origin && isAllowedOrigin(origin)) {
        res.header("Access-Control-Allow-Origin", origin);
        res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
        res.header("Access-Control-Allow-Headers", "Content-Type, x-api-key");
        res.sendStatus(200);
      } else {
        res.sendStatus(403);
      }
    });

    return middlewares;
  };

  return config;
}

module.exports = setupDevServer;
