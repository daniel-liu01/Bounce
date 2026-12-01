const DRAFT_KEY = "bounce-new-ball";

export type NewBallDraft = {
  name: string;
  notes: string;
  ballId: string;
  taskId?: string;
};

export function readDraft(): NewBallDraft | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return null;
    }

    const draft = JSON.parse(raw) as NewBallDraft;
    if (typeof draft.name !== "string" || !draft.ballId) {
      return null;
    }

    if (draft.taskId != null && typeof draft.taskId !== "string") {
      return null;
    }

    return draft;
  } catch {
    return null;
  }
}

export function writeDraft(draft: NewBallDraft) {
  window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft() {
  window.sessionStorage.removeItem(DRAFT_KEY);
}
