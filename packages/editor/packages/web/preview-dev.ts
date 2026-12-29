// Dev-only Vite toolchain using Deno's Node compatibility. No subprocess
// permission other than the installed esbuild executable.
const platform = { darwin: "darwin", linux: "linux", windows: "win32" }[Deno.build.os];
const arch = { x86_64: "x64", aarch64: "arm64" }[Deno.build.arch];
if (!platform || !arch) throw new Error("Unsupported preview platform");
const executable = platform === "win32" ? "esbuild.exe" : "bin/esbuild";
const esbuild = await Deno.realPath(`node_modules/@esbuild/${platform}-${arch}/${executable}`);
const status = await new Deno.Command(Deno.execPath(), {
  args: [
    "run", "--no-config", "--no-lock", "--node-modules-dir=manual",
    "--allow-read", "--allow-env", "--allow-write=.", "--allow-net=127.0.0.1:5173",
    "--allow-ffi", "--allow-sys", `--allow-run=${esbuild}`,
    "node_modules/vite/bin/vite.js", "--config", "vite.config.preview.ts",
  ],
  stdin: "inherit", stdout: "inherit", stderr: "inherit",
}).spawn().status;
Deno.exit(status.code);
