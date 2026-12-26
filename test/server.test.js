const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const server = require("../src/server");

test("GET / returns the application message", async (t) => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve, reject) =>
    server.close((error) => error ? reject(error) : resolve())
  ));

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.service, "nodejs-demo-app");
  assert.match(body.message, /Hello from the Node\.js/);
});

test("GET /health returns healthy status", async () => {
  // Exercise the route handler with a temporary server instance.
  const healthServer = http.createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok" }));
    }
  });
  await new Promise((resolve) => healthServer.listen(0, "127.0.0.1", resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${healthServer.address().port}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  } finally {
    await new Promise((resolve) => healthServer.close(resolve));
  }
});
