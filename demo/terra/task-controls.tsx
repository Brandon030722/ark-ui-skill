import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

export type TaskReview = {
  heading: string;
  record: string;
  detail: string;
  done: string;
  result: string;
  checks: ReadonlyArray<readonly [passed: boolean, label: string]>;
};

export function TaskReadiness({ task, className }: {
  task: TaskReview;
  className: string;
}) {
  const remaining = task.checks.filter(([passed]) => !passed);
  return (
    <div id="task-readiness" className={`${className} task-state task-readiness`}
      data-committed={Boolean(task.result)}
      data-blocked={remaining.length > 0}
    >
      <div className="task-readiness-summary">
        <span className="task-check-track" aria-hidden="true">
          {task.checks.map(([passed, label]) => <i key={label} data-passed={passed} />)}
        </span>
        <span className="is-submit" aria-live={task.result ? "off" : "polite"}>{task.result ? task.done : remaining.length
          ? `${remaining.length} 项待处理`
          : `${task.checks.length} 项已核验`}</span>
      </div>
      {remaining.length > 0 && (
        <ul aria-label="未满足的条件">
          {remaining.map(([, label]) => <li key={label}>{label}</li>)}
        </ul>
      )}
    </div>
  );
}

export function TaskAction({ task, onCommit, children }: {
  task: TaskReview;
  onCommit: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const blocked = task.checks.some(([passed]) => !passed);
  const committed = Boolean(task.result);

  return (
    <>
      <button
        type="button"
        className={`task-action ${committed ? "is-confirmed" : ""}`}
        aria-haspopup="dialog"
        aria-describedby="task-readiness"
        aria-disabled={committed || undefined}
        disabled={blocked}
        data-committed={committed}
        onClick={() => {
          const current = dialog.current;
          if (!current || current.open || blocked || committed) return;
          current.returnValue = "";
          current.showModal();
        }}
      >
        {committed ? task.done : children}
      </button>
      {createPortal(<dialog ref={dialog} className="task-review-dialog" aria-labelledby={titleId}
        onClose={(event) => {
          if (event.currentTarget.returnValue === "confirm" && !blocked && !committed) onCommit();
        }}
      >
        <form method="dialog">
          <h2 id={titleId}>{task.heading}</h2>
          <p className="task-review-record">{task.record}</p>
          <p>{task.detail}</p>
          <div className="task-review-actions">
            <button value="cancel" autoFocus>返回检查</button>
            <button value="confirm">确认</button>
          </div>
        </form>
      </dialog>, document.body)}
    </>
  );
}
