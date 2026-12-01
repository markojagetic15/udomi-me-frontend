import type { ListingType } from '../../listing';
import type { PublicUser } from '../../user';

// Questionnaire sent with the first message about an adoption listing.
export interface AdoptionApplication {
  housing: 'house' | 'flat';
  has_yard: boolean;
  renting: boolean;
  landlord_ok?: boolean;
  has_children: boolean;
  other_pets?: string;
  experience?: string;
  hours_alone: number;
}

// Only on the single-conversation endpoint.
export interface TrustInfo {
  member_since: string;
  email_verified: boolean;
  google_account: boolean;
  pets_rehomed: number;
  active_pets: number;
  upheld_reports: number;
}

export interface ConversationSummary {
  id: string;
  role: 'owner' | 'participant';
  // Thread started by an admin as the Udomi me team (no listing attached).
  is_support: boolean;
  other: PublicUser;
  other_banned: boolean;
  listing: {
    id: string;
    title: string;
    image: string | null;
    listing_type: ListingType;
    is_adopted: boolean;
  } | null;
  application: (AdoptionApplication & { submitted_at: string }) | null;
  other_trust?: TrustInfo;
  // Single-conversation endpoint only. 'me' = I blocked them; 'other' = they
  // blocked me. Either way nobody can write in the thread.
  blocked?: 'me' | 'other' | null;
  last_message_at: string;
  last_message_preview: string | null;
  unread: boolean;
}

export interface MessageReaction {
  emoji: string;
  mine: boolean;
}

export interface ChatMessage {
  id: string;
  // '' when the message is just a photo.
  body: string;
  image_url: string | null;
  created_at: string;
  sender_id: string;
  mine: boolean;
  // Your own message has been read by the other side.
  seen: boolean;
  reactions: MessageReaction[];
}
