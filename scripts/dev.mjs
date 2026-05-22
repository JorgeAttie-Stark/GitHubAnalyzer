import { spawn } from "node:child_process"
import { execSync } from "node:child_process"
import { existsSync, readFileSync, unlinkSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const lockPath = join(root, ".next/dev/lock")
const port = Number(process.env.PORT) || 3000

function pidAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

function stopPid(pid) {
  try {
    process.kill(pid, "SIGTERM")
  } catch {
    /* already gone */
  }
}

function stopPortListeners(p) {
  try {
    const out = execSync(`lsof -ti :${p}`, { encoding: "utf8", cwd: root }).trim()
    if (!out) return
    for (const pid of out.split("\n")) {
      if (pid) stopPid(Number(pid))
    }
  } catch {
    /* port free */
  }
}

if (existsSync(lockPath)) {
  try {
    const { pid } = JSON.parse(readFileSync(lockPath, "utf8"))
    if (pid && pidAlive(pid)) stopPid(pid)
  } catch {
    /* ignore bad lock */
  }
  unlinkSync(lockPath)
}

stopPortListeners(port)

const nextBin = join(root, "node_modules/next/dist/bin/next")
const child = spawn(process.execPath, [nextBin, "dev", "-p", String(port)], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, PORT: String(port) }
})

child.on("exit", (code) => process.exit(code ?? 0))
