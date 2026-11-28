/**
 * TripCraft AI — Anna App Host API Bridge
 *
 * Wraps the Anna App SDK (`/static/anna-apps/_sdk/latest/index.js`) with:
 * - Safe dynamic import so standalone previews do not crash on 404
 * - Dependency injection (`setRuntimeForTest`) for `@anna-ai/cli/test` (`mountBundle`)
 * - Honest error classification for `anna.llm.complete`, `anna.storage.*`, and `anna.share.*`
 */

const LOCAL_STORAGE_PREFIX = "tripcraft_standalone:";

export class AnnaBridge {
  constructor() {
    this.runtime = null;
    this.mode = "standalone"; // "anna" | "standalone"
    this.llmAvailable = false;
    this.isTestHarness = false;
  }

  /**
   * Inject a runtime (used by vitest `mountBundle` tests).
   */
  setRuntime(runtime, { isTestHarness = true } = {}) {
    this.runtime = runtime;
    this.mode = runtime ? "anna" : "standalone";
    this.llmAvailable = Boolean(runtime?.llm?.complete);
    this.isTestHarness = isTestHarness;
  }

  /**
   * Connect to Anna host if running inside an Anna App iframe (`?wid=...&t=...`).
   */
  async connect() {
    if (this.runtime) return this.runtime;

    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();

    const hasAnnaParams = params.has("wid") && params.has("t");
    if (!hasAnnaParams) {
      this.mode = "standalone";
      this.llmAvailable = false;
      return null;
    }

    try {
      const sdk = await import("/static/anna-apps/_sdk/latest/index.js");
      this.runtime = await sdk.AnnaAppRuntime.connect();
      this.mode = "anna";
      this.llmAvailable = Boolean(this.runtime?.llm?.complete);
      return this.runtime;
    } catch (err) {
      console.warn("[TripCraft] Anna SDK connection failed, using standalone mode:", err?.message || err);
      this.runtime = null;
      this.mode = "standalone";
      this.llmAvailable = false;
      return null;
    }
  }

  isAnnaConnected() {
    return this.mode === "anna" && Boolean(this.runtime);
  }

  getEntryPayload() {
    return this.runtime?.entryPayload ?? null;
  }

  getLocale() {
    return this.runtime?.locale ?? null;
  }

  onEntryPayload(cb) {
    if (!this.runtime?.on) return () => {};
    return this.runtime.on("entry_payload", cb);
  }

  onLocaleChange(cb) {
    if (!this.runtime?.onLocaleChange) return () => {};
    return this.runtime.onLocaleChange(cb);
  }

  onThemeChange(cb) {
    if (!this.runtime?.onThemeChange) return () => {};
    return this.runtime.onThemeChange(cb);
  }

  async setWindowTitle(title) {
    if (!this.runtime?.window?.set_title) return;
    try {
      await this.runtime.window.set_title({ title: String(title).slice(0, 120) });
    } catch {
      /* non-fatal */
    }
  }

  // -------------------------------------------------------------------------
  // Storage (Anna APS / runtime_state, with standalone localStorage fallback)
  // -------------------------------------------------------------------------

  async storageGet(key) {
    if (this.runtime?.storage?.get) {
      if (this.isTestHarness) {
        return (await this.runtime.storage.get(key)) ?? null;
      }
      const res = await this.runtime.storage.get({ key });
      return res?.value ?? null;
    }
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async storageSet(key, value) {
    if (this.runtime?.storage?.set) {
      if (this.isTestHarness) {
        return await this.runtime.storage.set(key, value);
      }
      return await this.runtime.storage.set({ key, value });
    }
    try {
      localStorage.setItem(LOCAL_STORAGE_PREFIX + key, JSON.stringify(value));
      return { ok: true };
    } catch (err) {
      throw new Error("Local storage write failed: " + (err?.message || err));
    }
  }

  async storageDelete(key) {
    if (this.runtime?.storage?.delete) {
      return await this.runtime.storage.delete({ key });
    }
    if (this.isTestHarness && this.runtime?.call) {
      return await this.runtime.call("storage", "delete", { key });
    }
    try {
      localStorage.removeItem(LOCAL_STORAGE_PREFIX + key);
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  // -------------------------------------------------------------------------
  // LLM Completion (anna.llm.complete)
  // -------------------------------------------------------------------------

  async llmComplete({ systemPrompt, userPrompt, maxTokens = 6000 }) {
    if (!this.runtime?.llm?.complete) {
      return {
        ok: false,
        code: "standalone_no_llm",
        message: "Anna LLM is unavailable in standalone preview mode.",
      };
    }

    const messages = [];
    if (systemPrompt) {
      messages.push({ role: "system", content: { type: "text", text: systemPrompt } });
    }
    messages.push({ role: "user", content: { type: "text", text: userPrompt } });

    try {
      const reply = await this.runtime.llm.complete({
        messages,
        maxTokens,
      });
      const text = reply?.content?.text ?? "";
      if (!text.trim()) {
        return {
          ok: false,
          code: "empty_response",
          message: "LLM returned an empty response.",
        };
      }
      return {
        ok: true,
        text,
        model: reply?.model ?? "anna-default",
        usage: reply?.usage ?? null,
        stopReason: reply?.stopReason ?? "endTurn",
      };
    } catch (err) {
      const code = err?.code || err?.error?.code || "llm_error";
      if (code === "not_implemented") {
        this.llmAvailable = false;
      }
      return {
        ok: false,
        code,
        message: err?.message || String(err),
      };
    }
  }

  // -------------------------------------------------------------------------
  // Public Share Links (anna.files.* + anna.share.publish)
  // -------------------------------------------------------------------------

  async publishPublicHtml({ html, title, description }) {
    if (!this.runtime?.files?.upload_init || !this.runtime?.share?.publish) {
      throw new Error("Anna public share requires running inside Anna OS (with APS storage).");
    }
    const stamp = Date.now().toString(36);
    const base = `tripcraft/${stamp}`;
    const path = `${base}/index.html`;
    const bytes = new TextEncoder().encode(html);

    const init = await this.runtime.files.upload_init({
      path,
      content_type: "text/html; charset=utf-8",
      size: bytes.length,
    });

    const putRes = await fetch(init.put_url, {
      method: "PUT",
      headers: init.headers || {},
      body: bytes,
    });
    if (!putRes.ok) {
      throw new Error(`Upload PUT failed (${putRes.status})`);
    }
    const etag = (putRes.headers.get("ETag") || "").replace(/"/g, "") || init.upload_id;
    await this.runtime.files.upload_finalize({
      path,
      etag,
      size_bytes: bytes.length,
    });

    return await this.runtime.share.publish({
      paths: [path],
      entry: path,
      title: String(title).slice(0, 120),
      description: String(description || "").slice(0, 300),
    });
  }
}
