try {
  console.log("CWD:", process.cwd());
  console.log("Next Resolve:", require.resolve('next/dist/server/lib/start-server'));
} catch (e) {
  console.error("Failed to resolve Next:", e.message);
}
