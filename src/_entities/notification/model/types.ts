export type NotificationType =
  | 'message'
  | 'interest'
  | 'saved_search_match'
  | 'listing_hidden'
  | 'listing_removed'
  | 'shelter_verified'
  | 'shelter_rejected'
  | 'shelter_application'
  | 'listing_pending'
  | 'listing_approved'
  | 'listing_rejected'
  | 'adoption_followup'
  | 'adoption_story_prompt'
  | 'adopter_update'
  | 'shelter_donation_changed'
  | 'listing_photos_changed';

export interface AppNotification {
  id: string;
  type: NotificationType;
  data: Record<string, string | number | null>;
  is_read: boolean;
  created_at: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: Record<string, string | number | boolean | string[]>;
  created_at: string;
}
