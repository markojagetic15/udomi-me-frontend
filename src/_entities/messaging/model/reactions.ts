// Mirrors REACTIONS in the backend's MessageReaction.entity.ts.
export const REACTIONS = ['❤️', '👍', '😂', '😮', '😢', '🐾'] as const;
export type Reaction = (typeof REACTIONS)[number];
