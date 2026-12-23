import { createRoot } from "react-dom/client";
import { App, read } from "./App";
import "./style.css";

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
async function smoke() {
	const r = await read("sprint0");
	const bad = await read("invalid");
	if (
		r.success &&
		r.data.launches > 0 &&
		!bad.success &&
		bad.error.code === "INVALID_SCOPE" &&
		bad.error.message
	)
		await read("smoke-finish");
}
if (import.meta.env.VITE_SMOKE === "1") void smoke();
