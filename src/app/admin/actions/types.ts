export type ActionState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Increments on each response so forms can react (e.g. reset) after a save. */
  savedAt?: number;
};

export const initialActionState: ActionState = {};
