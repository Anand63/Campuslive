const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const logFile = path.join(__dirname, "debug_seed_output.json");
const result = { stdout: "", stderr: "", exitCode: null, error: null };

try {
    const out = execSync("node seed.js", {
        cwd: __dirname,
        timeout: 30000,
        encoding: "utf8",
        stdio: ["pipe", "pipe", "pipe"],
    });
    result.stdout = out;
    result.exitCode = 0;
} catch (e) {
    result.stdout = e.stdout || "";
    result.stderr = e.stderr || "";
    result.exitCode = e.status;
    result.error = e.message;
}

fs.writeFileSync(logFile, JSON.stringify(result, null, 2), "utf8");
console.log("Done - check debug_seed_output.json");
