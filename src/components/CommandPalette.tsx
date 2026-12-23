import { ArrowRight, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { type AppScreen, screenDefinitions } from "../types";

type Props = { onClose: () => void; onNavigate: (screen: AppScreen) => void };

export function CommandPalette({ onClose, onNavigate }: Props) {
	const [query, setQuery] = useState("");
	const [activeIndex, setActiveIndex] = useState(0);
	const searchInput = useRef<HTMLInputElement>(null);
	useEffect(() => {
		searchInput.current?.focus();
	}, []);
	const results = useMemo(() => {
		const value = query.trim().toLowerCase();
		return screenDefinitions
			.filter(
				(screen) =>
					!value ||
					`${screen.label} ${screen.title} ${screen.description}`
						.toLowerCase()
						.includes(value),
			)
			.slice(0, 8);
	}, [query]);

	function choose(screen: AppScreen) {
		onNavigate(screen);
		onClose();
	}

	return (
		<div className="modal-backdrop palette-backdrop">
			<section
				className="command-palette"
				role="dialog"
				aria-modal="true"
				aria-labelledby="palette-title"
			>
				<h2 id="palette-title" className="sr-only">
					Search Jael
				</h2>
				<div className="palette-input-row">
					<Search size={18} />
					<label className="sr-only" htmlFor="palette-search">
						Search screens and actions
					</label>
					<input
						id="palette-search"
						ref={searchInput}
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
							setActiveIndex(0);
						}}
						onKeyDown={(event) => {
							if (event.nativeEvent.isComposing || event.keyCode === 229)
								return;
							if (event.key === "ArrowDown" && results.length) {
								event.preventDefault();
								setActiveIndex((current) =>
									Math.min(current + 1, results.length - 1),
								);
							}
							if (event.key === "ArrowUp" && results.length) {
								event.preventDefault();
								setActiveIndex((current) => Math.max(current - 1, 0));
							}
							if (event.key === "Enter" && results[activeIndex]) {
								event.preventDefault();
								choose(results[activeIndex].id);
							}
						}}
						role="combobox"
						aria-autocomplete="list"
						aria-expanded={results.length > 0}
						aria-controls="palette-results"
						aria-activedescendant={
							results[activeIndex]
								? `palette-result-${results[activeIndex].id}`
								: undefined
						}
						placeholder="Search screens and actions…"
					/>
					<kbd>ESC</kbd>
				</div>
				<p className="palette-section-label">Workspace</p>
				<div
					id="palette-results"
					className="palette-results"
					role="listbox"
					aria-label="Workspace screens"
				>
					{results.length ? (
						results.map((screen, index) => (
							<button
								type="button"
								id={`palette-result-${screen.id}`}
								key={screen.id}
								className={activeIndex === index ? "is-selected" : ""}
								role="option"
								aria-selected={activeIndex === index}
								tabIndex={-1}
								onClick={() => choose(screen.id)}
							>
								<span>
									<strong>{screen.label}</strong>
									<small>{screen.description}</small>
								</span>
								<ArrowRight size={16} />
							</button>
						))
					) : (
						<p className="empty-state">No matching screens.</p>
					)}
				</div>
				<div className="palette-footer">
					<span>Use search to move through the local demo</span>
					<span>
						<kbd>↑</kbd> <kbd>↓</kbd> select <kbd>↵</kbd> open
					</span>
				</div>
			</section>
		</div>
	);
}
