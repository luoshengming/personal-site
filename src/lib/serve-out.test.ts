import { type ChildProcess, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createConnection } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, expect, it } from "vitest";

const script = resolve("scripts/serve-out.mjs");
const children: ChildProcess[] = [];
const directories: string[] = [];

function workspace() {
  const directory = mkdtempSync(join(tmpdir(), "serve-out-"));
  directories.push(directory);
  mkdirSync(join(directory, "out"));
  writeFileSync(join(directory, "out", "index.html"), "hello garden");
  return directory;
}

function start(directory: string) {
  return new Promise<number>((accept, reject) => {
    const child = spawn(process.execPath, [script, "--port", "0"], {
      cwd: directory,
      env: { ...process.env, NEXT_PUBLIC_BASE_PATH: "" },
    });
    children.push(child);
    let output = "";
    const timer = setTimeout(
      () => reject(new Error(`serve-out did not start: ${output}`)),
      5000,
    );
    child.stdout?.on("data", (chunk: Buffer) => {
      output += chunk.toString();
      const match = output.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
      if (!match) return;
      clearTimeout(timer);
      accept(Number(match[1]));
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`serve-out exited with ${code}: ${output}`));
    });
  });
}

function request(port: number, head: string) {
  return new Promise<string>((accept, reject) => {
    const socket = createConnection({ port, host: "127.0.0.1" });
    let data = "";
    socket.setTimeout(5000);
    socket.on("connect", () => socket.write(head));
    socket.on("data", (chunk) => {
      data += chunk.toString();
    });
    socket.on("end", () => accept(data));
    socket.on("timeout", () => reject(new Error("request timed out")));
    socket.on("error", reject);
  });
}

function stop(child: ChildProcess) {
  return new Promise<void>((accept) => {
    if (child.exitCode !== null) {
      accept();
      return;
    }
    child.once("exit", () => accept());
    child.kill();
  });
}

afterEach(async () => {
  for (const child of children.splice(0)) await stop(child);
  for (const directory of directories.splice(0)) {
    rmSync(directory, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 50,
    });
  }
});

it("rejects a malformed request URL with 400 and keeps serving", async () => {
  const directory = workspace();
  const port = await start(directory);
  const bad = await request(
    port,
    "GET // HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n",
  );
  expect(bad.startsWith("HTTP/1.1 400")).toBe(true);
  const good = await request(
    port,
    "GET / HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n",
  );
  expect(good.startsWith("HTTP/1.1 200")).toBe(true);
  expect(good).toContain("hello garden");
  expect(children[0].exitCode).toBeNull();
}, 15_000);
