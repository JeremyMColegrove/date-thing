// Chrono Date Helper (Simple)
/** biome-ignore-all lint/a11y/useKeyWithClickEvents: <explanation> */
/** biome-ignore-all lint/a11y/noAutofocus: <explanation> */
// TypeScript + React + Tailwind + chrono-node + lodash-es (debounce)
// Install: npm i chrono-node lodash-es

import * as chrono from "chrono-node";
import { copy } from "clipboard";
import { debounce } from "lodash";
import { useEffect, useMemo, useRef, useState } from "react";
import Favicon from "./assets/favicon.png";

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));

const fmt = {
	mmddyyyy: (d: Date) =>
		`${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}/${d.getFullYear()}`,
	monthDayYear: (d: Date) =>
		new Intl.DateTimeFormat(undefined, {
			month: "long",
			day: "numeric",
			year: "numeric",
		}).format(d),
	yyyymmdd: (d: Date) =>
		`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`,
	time24: (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`,
	time12: (d: Date) =>
		new Intl.DateTimeFormat(undefined, {
			hour: "numeric",
			minute: "2-digit",
			hour12: true,
		}).format(d),
};

export default function ChronoDateHelper() {
	const [text, setText] = useState("");
	const [date, setDate] = useState<Date | null>(null);

	const run = useMemo(
		() =>
			debounce((t: string) => {
				try {
					const parsed = t.trim() ? chrono.parseDate(t) : null;
					setDate(parsed ?? null);
				} catch {
					setDate(null);
				}
			}, 200),
		[],
	);

	useEffect(() => {
		run(text);
		return () => run.cancel();
	}, [text, run]);

	return (
		<div className="min-h-screen w-svw bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
			<div className="mx-auto max-w-3xl px-4 py-14">
				<div className="flex w-full mb-24 justify-center gap-2 items-center">
					<img className="w-16 aspect-square" src={Favicon} alt="icon" />{" "}
					<h1 className="font-medium tracking-tight">Date Thing</h1>
				</div>
				<div className="relative">
					<input
						autoFocus
						value={text}
						onChange={(e) => setText(e.target.value)}
						placeholder="Type here..."
						className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 placeholder:text-slate-400 placeholder:opacity-50 bg-white dark:bg-slate-800 px-6 py-6 text-2xl sm:text-3xl shadow-sm outline-none focus:border-slate-300 dark:focus:border-slate-600"
					/>
					<p className="mt-2 text-sm text-slate-500 dark:text-slate-400 opacity-70">
						Type what you want, in plain english (e.g. "next Friday 6pm",
						"tomorrow at noon", "today + 35 days")
					</p>
				</div>

				<div className="mt-6 space-y-2">
					{date ? (
						<>
							<Row label="MM/DD/YYYY" value={fmt.mmddyyyy(date)} />
							<Row label="Month Day, Year" value={fmt.monthDayYear(date)} />
							<Row label="YYYY-MM-DD" value={fmt.yyyymmdd(date)} />
							<Row label="Time (24h)" value={fmt.time24(date)} />
							<Row label="Time (12h)" value={fmt.time12(date)} />
						</>
					) : text.trim() ? (
						<p className="text-slate-500 text-center">No date recognized.</p>
					) : (
						<p className="text-slate-500 text-center">
							The calculated date will appear here.
						</p>
					)}
				</div>
			</div>
		</div>
	);
}

function Row({ label, value }: { label: string; value: string }) {
	const [copied, setCopied] = useState(false);
	const timeoutRef = useRef<number | null>(null);

	const onCopy = () => {
		copy(value);
		setCopied(true);
		if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
		timeoutRef.current = window.setTimeout(() => setCopied(false), 1200);
	};

	useEffect(() => {
		return () => {
			if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
		};
	}, []);

	return (
		<pre
			onClick={onCopy}
			title="Click to copy"
			className="flex items-center hover:cursor-pointer justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3"
		>
			<span className="text-slate-600 dark:text-slate-300">{label}</span>
			<span className="flex items-center gap-2">
				<code className="text-sm">{value}</code>
				<span
					aria-live="polite"
					className={`text-emerald-600 text-xs transition-opacity duration-200 ${
						copied ? "opacity-100" : "opacity-0"
					}`}
				>
					Copied!
				</span>
			</span>
		</pre>
	);
}
