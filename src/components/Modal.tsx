import { ArrowRight, LockKeyhole, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ModalKind } from "../types";

type Props = {
	kind: ModalKind;
	onClose: () => void;
	onCreateProject: (name: string, description: string) => void;
	onToast: (message: string) => void;
};

export function Modal({ kind, onClose, onCreateProject, onToast }: Props) {
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const projectNameInput = useRef<HTMLInputElement>(null);
	useEffect(() => {
		if (kind === "project") projectNameInput.current?.focus();
	}, [kind]);
	if (!kind) return null;
	const isProject = kind === "project";
	const title = isProject
		? "Create a local project"
		: kind === "context"
			? "Add context"
			: "Workspace tools";

	function submit() {
		if (isProject) {
			if (!name.trim()) return onToast("Enter a project name.");
			onCreateProject(name.trim(), description.trim() || "Local demo project");
			setName("");
			setDescription("");
			onClose();
		} else {
			onToast(
				kind === "context"
					? "Context selection is a local preview. No files were read."
					: "Tools are shown for discovery only. No external operation is available.",
			);
			onClose();
		}
	}

	return (
		<div className="modal-backdrop">
			<section
				className="dialog-card"
				role="dialog"
				aria-modal="true"
				aria-labelledby="dialog-title"
			>
				<header className="dialog-header">
					<div>
						<span className="eyebrow">LOCAL WORKSPACE</span>
						<h2 id="dialog-title">{title}</h2>
					</div>
					<button
						className="icon-button"
						type="button"
						aria-label="Close dialog"
						onClick={onClose}
					>
						<X size={17} />
					</button>
				</header>
				{isProject ? (
					<div className="dialog-body">
						<label htmlFor="project-name">Project name</label>
						<input
							id="project-name"
							ref={projectNameInput}
							value={name}
							maxLength={72}
							onChange={(event) => setName(event.target.value)}
							placeholder="e.g. Coastal access"
						/>
						<label htmlFor="project-description">Description</label>
						<textarea
							id="project-description"
							value={description}
							maxLength={240}
							onChange={(event) => setDescription(event.target.value)}
							placeholder="What will this project be used for?"
							rows={3}
						/>
						<div className="dialog-note">
							<LockKeyhole size={15} />
							<span>
								Creates a local project record. Browser preview keeps it in this
								session only; no folder, account, or backend is created.
							</span>
						</div>
					</div>
				) : (
					<div className="dialog-body">
						<div className="dialog-option">
							<span className="dialog-option-icon">
								<LockKeyhole size={17} />
							</span>
							<div>
								<strong>
									{kind === "context" ? "Sample context" : "Local tools"}
								</strong>
								<small>
									{kind === "context"
										? "Use illustrative items only; no files are accessed."
										: "Research, design, app building, documents, and workflow previews."}
								</small>
							</div>
						</div>
						<div className="dialog-option">
							<span className="dialog-option-icon">
								<ArrowRight size={17} />
							</span>
							<div>
								<strong>Backend unavailable</strong>
								<small>
									Actions that need services remain clearly marked as demo or
									unavailable.
								</small>
							</div>
						</div>
					</div>
				)}
				<footer className="dialog-footer">
					<button className="button-secondary" type="button" onClick={onClose}>
						Cancel
					</button>
					<button className="button-primary" type="button" onClick={submit}>
						{isProject ? "Create project" : "Continue"}
						<ArrowRight size={15} />
					</button>
				</footer>
			</section>
		</div>
	);
}
