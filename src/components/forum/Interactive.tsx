"use client";

/**
 * Client-side interactive pieces: reactions, rumor credibility votes, poll
 * votes, the reply box and the anonymous rumor box. Toggles update
 * optimistically and roll back if the Server Action fails.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { createReply, markAnswer, postRumor, react, vote, type ActionState, type ReactionKind } from "@/app/actions";
import { Icon } from "@/components/Icon";
import type { PollOption, ReactionCount } from "@/lib/forum/types";
import { useI18n } from "@/lib/i18n/client";
import { fmt, plural } from "@/lib/i18n/format";
import styles from "./forum.module.css";

export function FormStatus({ state }: { state: ActionState | null }) {
  const pathname = usePathname();
  const { t } = useI18n();
  if (!state || !state.code) return null;
  return (
    <p role="status" className={`notice ${state.ok ? "tone-vine" : "tone-amber"}`} style={{ margin: 0 }}>
      <Icon name={state.ok ? "check" : "info"} className="ico-sm" />
      <span>
        {fmt(t.actions[state.code], state.params)}
        {state.needsLogin && (
          <>
            {" "}
            <a href={`/api/auth/login?returnTo=${encodeURIComponent(pathname)}`}>{t.interactive.signIn}</a>
          </>
        )}
      </span>
    </p>
  );
}

/** Shared optimistic toggle: flips local state, calls `react`, rolls back on failure. */
function useToggle(subjectId: string | undefined, threadNumber: number) {
  const [mine, setMine] = useState<Partial<Record<ReactionKind, boolean>>>({});
  const [error, setError] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle(kind: ReactionKind, on: boolean, also?: { kind: ReactionKind; on: boolean }) {
    const before = mine;
    setMine({ ...mine, [kind]: on, ...(also ? { [also.kind]: also.on } : {}) });
    setError(null);
    if (!subjectId) return; // sample data: local only
    startTransition(async () => {
      let result = await react({ subjectId, threadNumber, kind, on });
      if (result.ok && also) result = await react({ subjectId, threadNumber, kind: also.kind, on: also.on });
      if (!result.ok) {
        setMine(before);
        setError(result);
      }
    });
  }
  return { mine, toggle, error, pending };
}

export function ReactionBar({ reactions, subjectId, threadNumber }: { reactions: ReactionCount[]; subjectId?: string; threadNumber: number }) {
  const { mine, toggle, error, pending } = useToggle(subjectId, threadNumber);
  const { t } = useI18n();
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row" style={{ gap: 8 }} aria-busy={pending}>
        {reactions.map((r) => {
          const on = !!mine[r.kind];
          return (
            <button key={r.kind} type="button" className="react" aria-pressed={on} onClick={() => toggle(r.kind, !on)}>
              {t.interactive.reactions[r.kind]} <span>{r.count + (on ? 1 : 0)}</span>
            </button>
          );
        })}
      </div>
      <FormStatus state={error} />
    </div>
  );
}

export function CredibilityVote({ believe, doubt, subjectId, threadNumber }: { believe: number; doubt: number; subjectId?: string; threadNumber: number }) {
  const { mine, toggle, error } = useToggle(subjectId, threadNumber);
  const { locale, t } = useI18n();
  const up = believe + (mine.believe ? 1 : 0);
  const down = doubt + (mine.doubt ? 1 : 0);
  const total = up + down;
  const pct = total === 0 ? 0 : Math.round((up / total) * 100);
  const pick = (kind: "believe" | "doubt") => {
    const other = kind === "believe" ? "doubt" : "believe";
    if (mine[kind]) toggle(kind, false);
    else toggle(kind, true, mine[other] ? { kind: other, on: false } : undefined);
  };
  return (
    <>
      <div>
        <div className="row text-2" style={{ justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
          <span>{fmt(t.interactive.crediblePct, { pct })}</span>
          <span>{plural(locale, total, t.interactive.votes)}</span>
        </div>
        <div className={styles.credBar} aria-hidden="true">
          <div className={styles.credFill} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
        <button type="button" className={styles.vote} aria-pressed={!!mine.believe} onClick={() => pick("believe")}>
          <Icon name="check" size={16} />
          {t.interactive.credible}
        </button>
        <button type="button" className={styles.vote} aria-pressed={!!mine.doubt} onClick={() => pick("doubt")}>
          <Icon name="question" size={16} />
          {t.interactive.doubtful}
        </button>
      </div>
      <FormStatus state={error} />
    </>
  );
}

export function PollVote({ options, threadNumber }: { options: PollOption[]; threadNumber: number }) {
  const [state, setState] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();
  const { t } = useI18n();
  if (!options.some((o) => o.id)) return null;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row" style={{ gap: 8 }}>
        {options.map((o) =>
          o.id ? (
            <button
              key={o.id}
              type="button"
              className="btn"
              disabled={pending}
              onClick={() => startTransition(async () => setState(await vote({ pollOptionId: o.id!, threadNumber })))}
            >
              {fmt(t.interactive.voteFor, { label: o.label })}
            </button>
          ) : null,
        )}
      </div>
      <FormStatus state={state} />
    </div>
  );
}

export function ReplyBox({
  threadNumber,
  discussionId,
  replyToId,
  label,
  onDone,
}: {
  threadNumber: number;
  discussionId?: string;
  /** Top-level comment to reply under (GitHub allows one level of nesting). */
  replyToId?: string;
  label?: string;
  onDone?: () => void;
}) {
  const [body, setBody] = useState("");
  const { t } = useI18n();
  const fieldId = replyToId ? `reply-${replyToId}` : "reply-body";
  const [state, action, pending] = useActionState(async (prev: ActionState | null, formData: FormData) => {
    const result = await createReply(prev, formData);
    if (result.ok) {
      setBody("");
      onDone?.();
    }
    return result;
  }, null);
  return (
    <form action={action} className={replyToId ? "stack" : "card card-pad stack"} style={{ gap: 12 }}>
      <input type="hidden" name="thread" value={threadNumber} />
      <input type="hidden" name="discussionId" value={discussionId ?? ""} />
      {replyToId && <input type="hidden" name="replyTo" value={replyToId} />}
      <label htmlFor={fieldId} className="label" style={{ margin: 0 }}>
        {label ?? t.interactive.replyToThread}
      </label>
      <textarea
        id={fieldId}
        name="body"
        rows={replyToId ? 3 : 5}
        className="field"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={t.interactive.replyPlaceholder}
        aria-invalid={!!state?.fieldErrors?.body}
      />
      <FormStatus state={state} />
      <div className="row" style={{ gap: 12 }}>
        <span className="muted" style={{ fontSize: 13 }}>
          {t.interactive.replyNote}
        </span>
        <button className="btn btn-primary" type="submit" disabled={pending} style={{ marginLeft: "auto" }}>
          {pending ? t.interactive.sending : t.interactive.sendReply}
        </button>
      </div>
    </form>
  );
}

/**
 * Actions under a reply: upvote, reply (nested under the top-level comment),
 * and — for the question's author on Q&A threads — mark as the accepted answer.
 */
export function CommentActions({
  commentId,
  parentId,
  threadNumber,
  discussionId,
  ups,
  live,
  canMarkAnswer = false,
  isAnswer = false,
}: {
  commentId: string;
  parentId: string;
  threadNumber: number;
  discussionId?: string;
  ups: number;
  /** False for sample data: toggles stay local and nothing is sent. */
  live: boolean;
  canMarkAnswer?: boolean;
  isAnswer?: boolean;
}) {
  const { mine, toggle, error } = useToggle(live ? commentId : undefined, threadNumber);
  const [replying, setReplying] = useState(false);
  const [answerState, setAnswerState] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();
  const { t } = useI18n();
  return (
    <div className="stack" style={{ gap: 8, marginTop: 10 }}>
      <div className="row" style={{ gap: 4 }}>
        <button type="button" className="react" aria-pressed={!!mine.up} onClick={() => toggle("up", !mine.up)}>
          {t.interactive.up} <span>{ups + (mine.up ? 1 : 0)}</span>
        </button>
        <button type="button" className="btn btn-quiet" aria-expanded={replying} onClick={() => setReplying(!replying)}>
          {t.interactive.reply}
        </button>
        {canMarkAnswer && live && (
          <button
            type="button"
            className="btn btn-quiet"
            disabled={pending}
            onClick={() => startTransition(async () => setAnswerState(await markAnswer({ commentId, threadNumber, on: !isAnswer })))}
          >
            <Icon name="checkCircle" size={16} />
            {isAnswer ? t.interactive.unmarkAnswer : t.interactive.markAnswer}
          </button>
        )}
      </div>
      <FormStatus state={error} />
      <FormStatus state={answerState} />
      {replying && (
        <ReplyBox threadNumber={threadNumber} discussionId={discussionId} replyToId={parentId} label={t.interactive.replyToComment} onDone={() => setReplying(false)} />
      )}
    </div>
  );
}

/**
 * Anonymous posting box. With real GitHub data it shows a "planned" note
 * instead of a form, because posting needs a bot account that doesn't exist
 * yet (a form that always fails reads as broken). With sample data the form is
 * live so visitors can try it; nothing is stored.
 */
export function RumorBox({ planned }: { planned: boolean }) {
  const [state, action, pending] = useActionState(postRumor, null);
  const { t } = useI18n();
  if (planned) {
    return (
      <div className="card card-pad stack" style={{ gap: 6 }}>
        <strong>{t.interactive.rumorPlannedTitle}</strong>
        <p className="text-2" style={{ margin: 0, fontSize: 14 }}>
          {t.interactive.rumorPlannedBody}
        </p>
      </div>
    );
  }
  return (
    <form action={action} className="card card-pad stack" style={{ gap: 10 }}>
      <label htmlFor="rumor-body" className="label" style={{ margin: 0 }}>
        {t.interactive.rumorLabel}
      </label>
      <textarea id="rumor-body" name="body" rows={3} maxLength={280} className="field" placeholder={t.interactive.rumorPlaceholder} />
      <FormStatus state={state} />
      <div className="row" style={{ gap: 12 }}>
        <span className="muted" style={{ fontSize: 13 }}>
          {fmt(t.interactive.rumorNote, { name: t.common.anonymous })}
        </span>
        <button className="btn btn-primary" type="submit" disabled={pending} style={{ marginLeft: "auto" }}>
          {pending ? t.interactive.sending : t.interactive.rumorSend}
        </button>
      </div>
    </form>
  );
}

export function SignInPrompt({ returnTo, children }: { returnTo: string; children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="card card-pad stack" style={{ gap: 10, alignItems: "flex-start" }}>
      <p style={{ margin: 0 }}>{children}</p>
      <Link className="btn btn-primary" href={`/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`} prefetch={false}>
        <Icon name="github" />
        {t.interactive.signIn}
      </Link>
    </div>
  );
}
