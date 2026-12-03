"use client";

/**
 * New-thread form (design: 發表主題). Board picker, title, Markdown body with
 * a live preview tab, tags, and city/time/venue for meetups. Submits to the
 * createThread Server Action (which redirects to the new thread). Polls can't be
 * created through the GitHub API, so there is no poll option here. The draft is
 * kept in localStorage until it is published.
 */
import { useActionState, useState, useSyncExternalStore } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { createThread, type ActionState } from "@/app/actions";
import { Icon } from "@/components/Icon";
import type { Board } from "@/lib/boards";
import { useI18n } from "@/lib/i18n/client";
import type { MessageCode } from "@/lib/i18n/dict";
import { fmt } from "@/lib/i18n/format";
import { FormStatus } from "./Interactive";
import styles from "./composer.module.css";

const DRAFT_KEY = "grapevine:draft";

interface Draft {
  board: string;
  title: string;
  body: string;
  tags: string;
}

function readDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

const noopSubscribe = () => () => {};

export interface ComposerBoard extends Pick<Board, "slug" | "kind"> {
  name: string;
  hint: string;
  /** Why this board can't take new threads right now, if it can't. */
  disabledReason?: string;
}

export function Composer({ boards, initialBoard, cities }: { boards: ComposerBoard[]; initialBoard: string; cities: { value: string; label: string }[] }) {
  const [draft, setDraft] = useState<Draft>({ board: initialBoard, title: "", body: "", tags: "" });
  const [restored, setRestored] = useState(false);
  // The saved draft is only readable in the browser, so offer it after hydration instead of rendering it on the server.
  const hasSavedDraft = useSyncExternalStore(noopSubscribe, () => readDraft() !== null, () => false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const { locale, t } = useI18n();
  const c = t.composer;
  // Clear the saved draft as the post goes out; put it back if the post fails.
  const [state, action, pending] = useActionState(async (prev: ActionState | null, formData: FormData) => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // storage unavailable
    }
    const result = await createThread(prev, formData);
    if (!result.ok) {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // storage unavailable
      }
    }
    return result;
  }, null);
  const current = boards.find((b) => b.slug === draft.board);
  const err = state?.fieldErrors ?? {};
  const msg = (code?: MessageCode) => (code ? fmt(t.actions[code], state?.params) : undefined);

  function update(patch: Partial<Draft>) {
    setDraft((d) => {
      const next = { ...d, ...patch };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        // Drafts are a convenience; ignore storage failures.
      }
      return next;
    });
  }

  return (
    <form action={action} className="stack" style={{ gap: 22 }}>
      <input type="hidden" name="lang" value={locale} />
      {hasSavedDraft && !restored && !draft.title && !draft.body && (
        <div className="notice tone-grape">
          <Icon name="info" />
          <span style={{ flex: 1 }}>{c.draftFound}</span>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              const saved = readDraft();
              if (saved) setDraft({ ...saved, board: saved.board || initialBoard });
              setRestored(true);
            }}
          >
            {c.loadDraft}
          </button>
        </div>
      )}
      <fieldset className={styles.fieldset}>
        <legend className="label">{c.pickBoard}</legend>
        <div className={styles.boardGrid}>
          {boards.map((b) => (
            <label key={b.slug} className={styles.boardOpt} data-disabled={b.disabledReason ? true : undefined} title={b.disabledReason}>
              <input
                type="radio"
                name="board"
                value={b.slug}
                checked={draft.board === b.slug}
                disabled={!!b.disabledReason}
                onChange={() => update({ board: b.slug })}
                className="sr-only"
              />
              <span style={{ fontWeight: 700, fontSize: 14 }}>{b.name}</span>
              <span className="muted" style={{ fontSize: 12 }}>
                {b.disabledReason ?? b.hint}
              </span>
            </label>
          ))}
        </div>
        {err.board && <p className={styles.error}>{msg(err.board)}</p>}
      </fieldset>

      <div>
        <label className="label" htmlFor="t-title">
          {c.title}
        </label>
        <input
          id="t-title"
          name="title"
          className="field"
          value={draft.title}
          onChange={(e) => update({ title: e.target.value })}
          maxLength={120}
          aria-invalid={!!err.title}
          aria-describedby="t-title-hint"
        />
        <p id="t-title-hint" className="hint">
          {msg(err.title) ?? c.titleHint}
        </p>
      </div>

      <div className="card card-flat" style={{ overflow: "hidden" }}>
        <div className={styles.toolbar}>
          <div role="tablist" aria-label={c.mode} style={{ display: "flex" }}>
            <button type="button" role="tab" className="tab" aria-selected={tab === "write"} onClick={() => setTab("write")}>
              {c.write}
            </button>
            <button type="button" role="tab" className="tab" aria-selected={tab === "preview"} onClick={() => setTab("preview")}>
              {c.preview}
            </button>
          </div>
          <span className="muted" style={{ marginLeft: "auto", fontSize: 13 }}>
            {c.markdown}
          </span>
        </div>
        <label htmlFor="t-body" className="sr-only">
          {c.body}
        </label>
        <textarea
          id="t-body"
          name="body"
          rows={12}
          value={draft.body}
          onChange={(e) => update({ body: e.target.value })}
          className={styles.editor}
          hidden={tab !== "write"}
          aria-invalid={!!err.body}
          placeholder={c.bodyPlaceholder}
        />
        {tab === "preview" && (
          <div className="prose" style={{ padding: "16px 18px", minHeight: 280 }}>
            {draft.body.trim() ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
                {draft.body}
              </ReactMarkdown>
            ) : (
              <p className="muted">{c.nothingToPreview}</p>
            )}
          </div>
        )}
      </div>
      {err.body && <p className={styles.error}>{msg(err.body)}</p>}

      <div>
        <label className="label" htmlFor="t-tags">
          {c.tags}
        </label>
        <input id="t-tags" name="tags" className="field" value={draft.tags} onChange={(e) => update({ tags: e.target.value })} placeholder="react, suspense" />
        {err.tags && <p className={styles.error}>{msg(err.tags)}</p>}
      </div>

      {current?.kind === "meetup" && (
        <div className="card card-flat card-pad stack" style={{ gap: 12 }}>
          <div className="grid-2">
            <label className="text-2" style={{ fontSize: 13 }}>
              {c.city}
              <select name="city" className="field" defaultValue="" style={{ marginTop: 4 }} aria-invalid={!!err.city}>
                <option value="" disabled>
                  {c.pickCity}
                </option>
                {cities.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-2" style={{ fontSize: 13 }}>
              {c.when}
              <input name="when" className="field" placeholder={c.whenPlaceholder} maxLength={100} style={{ marginTop: 4 }} aria-invalid={!!err.when} />
            </label>
          </div>
          <label className="text-2" style={{ fontSize: 13 }}>
            {c.venue}
            <input name="venue" className="field" placeholder={c.venuePlaceholder} maxLength={100} style={{ marginTop: 4 }} aria-invalid={!!err.venue} />
          </label>
          {err.city && <p className={styles.error}>{msg(err.city)}</p>}
          {err.when && <p className={styles.error}>{msg(err.when)}</p>}
          {err.venue && <p className={styles.error}>{msg(err.venue)}</p>}
        </div>
      )}

      <FormStatus state={state} />
      <div className="row" style={{ justifyContent: "flex-end" }}>
        <span className="muted" style={{ fontSize: 13, marginRight: "auto" }}>
          {c.draftNote}
        </span>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? c.publishing : c.publish}
        </button>
      </div>
    </form>
  );
}
