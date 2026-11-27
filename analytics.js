// Eldoria lightweight anonymous session & playtime analytics client.
// Safe no-op when ANALYTICS_ENDPOINT is empty or offline; never blocks gameplay.

export const ANALYTICS_ENDPOINT = "https://eldoria-analytics.mhdamn1425.workers.dev/api/track";

const PLAYER_KEY = "eldoria.playerId";
const HEARTBEAT_MS = 20000;
const MIN_GAP_MS = 3500;

function randomId(prefix) {
	try {
		if (crypto?.randomUUID) {
			return prefix + "_" + crypto.randomUUID().replace(/-/g, "").slice(0, 20);
		}
	} catch {}
	return (
		prefix +
		"_" +
		Date.now().toString(36) +
		Math.random().toString(36).slice(2, 12)
	);
}

function getOrCreatePlayerId() {
	try {
		const existing = localStorage.getItem(PLAYER_KEY);
		if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
			return existing;
		}
		const fresh = randomId("pl");
		localStorage.setItem(PLAYER_KEY, fresh);
		return fresh;
	} catch {
		return randomId("pl");
	}
}

function detectPlatformSummary() {
	try {
		const ua = navigator.userAgent || "";
		if (/Android/i.test(ua)) return "Android";
		if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
		if (/Windows/i.test(ua)) return "Windows";
		if (/Mac/i.test(ua)) return "macOS";
		if (/Linux/i.test(ua)) return "Linux";
		return (navigator.platform || "").slice(0, 32);
	} catch {
		return "";
	}
}

export function initAnalytics(getSnapshot) {
	const playerId = getOrCreatePlayerId();
	const platform = detectPlatformSummary();

	let sessionId = "";
	let startedAtMs = 0;
	let baselinePlaySec = 0;
	let lastSentMs = 0;
	let timerId = null;

	function buildPayload() {
		if (!sessionId) return null;
		const snap = getSnapshot?.();
		const s = snap?.state;
		if (!s) return null;

		const rawPlay = Number(s.playTime || 0);
		const playSec = Math.max(0, Math.round(rawPlay - baselinePlaySec));
		const wallSec = Math.max(0, Math.round((Date.now() - startedAtMs) / 1000));

		return {
			playerId,
			sessionId,
			deviceType: snap.isMobile ? "mobile" : "desktop",
			platform,
			lang: snap.lang || "ms",
			playSec,
			wallSec,
			stage: Math.max(0, Math.round(Number(s.stage || 0))),
			scene: String(s.scene || snap.mode || "village").slice(0, 32),
			enemiesDefeated: Math.max(0, Math.round(Number(s.enemiesDefeated || 0))),
			completedGame: Boolean(snap.completed),
			source: "web",
		};
	}

	function transmit(payload, beacon = false) {
		if (!ANALYTICS_ENDPOINT || !payload) return;
		const body = JSON.stringify(payload);
		try {
			if (beacon && navigator?.sendBeacon) {
				navigator.sendBeacon(ANALYTICS_ENDPOINT, body);
				return;
			}
			fetch(ANALYTICS_ENDPOINT, {
				method: "POST",
				headers: { "Content-Type": "text/plain;charset=UTF-8" },
				body,
				keepalive: true,
			}).catch(() => {});
		} catch {}
	}

	function ping(force = false, beacon = false) {
		if (!ANALYTICS_ENDPOINT || !sessionId) return;
		const now = Date.now();
		if (!force && now - lastSentMs < MIN_GAP_MS) return;
		const payload = buildPayload();
		if (!payload) return;
		lastSentMs = now;
		transmit(payload, beacon);
	}

	function stopTimer() {
		if (timerId !== null) {
			clearInterval(timerId);
			timerId = null;
		}
	}

	function startSession(initialState) {
		stopTimer();
		sessionId = randomId("se");
		startedAtMs = Date.now();
		baselinePlaySec = Number(initialState?.playTime || 0);
		lastSentMs = 0;
		ping(true, false);
		timerId = setInterval(() => {
			if (!document.hidden) ping(true, false);
		}, HEARTBEAT_MS);
	}

	function endSession() {
		if (!sessionId) return;
		ping(true, true);
		stopTimer();
		sessionId = "";
	}

	window.addEventListener("pagehide", () => ping(true, true));
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) ping(true, true);
	});

	return {
		startSession,
		ping: (force = false) => ping(force, false),
		endSession,
	};
}
