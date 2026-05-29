/** Express Calculator - mean, median, mode routes.
 *
 */

const express = require("express");
const fs = require("fs");
const { parseNums, mean, median, mode } = require("./stats");

const app = express();

/** Build a basic HTML response for clients that ask for text/html. */
function toHtml(result) {
  const rows = Object.entries(result)
    .map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`)
    .join("");
  return `<!doctype html>
<html><head><title>${result.operation}</title></head>
<body><h1>${result.operation}</h1><table>${rows}</table></body></html>`;
}

/** Send the result honoring the Accept header.
 *  If ?save=true, also append the result (with timestamp) to results.json. */
function sendResult(req, res, result) {
  if (req.query.save === "true") {
    const record = { ...result, timestamp: new Date().toISOString() };
    fs.writeFileSync("results.json", JSON.stringify(record, null, 2));
  }

  if (req.accepts("html") && !req.accepts("json")) {
    res.type("html").send(toHtml(result));
  } else {
    res.json({ response: result });
  }
}

/** Build a handler that runs `op` (a stats function) and responds. */
function makeRoute(opName, opFn) {
  return (req, res, next) => {
    try {
      const nums = parseNums(req.query.nums);
      sendResult(req, res, { operation: opName, value: opFn(nums) });
    } catch (err) {
      next(err);
    }
  };
}

app.get("/mean", makeRoute("mean", mean));
app.get("/median", makeRoute("median", median));
app.get("/mode", makeRoute("mode", mode));

// Further Study: /all does all three at once
app.get("/all", (req, res, next) => {
  try {
    const nums = parseNums(req.query.nums);
    sendResult(req, res, {
      operation: "all",
      mean: mean(nums),
      median: median(nums),
      mode: mode(nums),
    });
  } catch (err) {
    next(err);
  }
});

// 404 handler - unknown routes
app.use((req, res) => {
  res.status(404).json({ error: { message: "Not found", status: 404 } });
});

// Centralized error handler - turns thrown errors into 400 responses
app.use((err, req, res, next) => {
  const status = err.status || 400;
  res.status(status).json({ error: { message: err.message, status } });
});

// Only start the server when this file is run directly, so tests
// can import the app without it listening on a port.
if (require.main === module) {
  const PORT = 3000;
  app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
}

module.exports = app;
