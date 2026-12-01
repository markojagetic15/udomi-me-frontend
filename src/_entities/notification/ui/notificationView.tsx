import type { TFunction } from 'i18next';
import {
  BadgeCheck,
  BadgeX,
  Bell,
  CircleCheck,
  CircleX,
  EyeOff,
  HandCoins,
  Heart,
  HeartHandshake,
  Images,
  PawPrint,
  Hourglass,
  MessageCircle,
  Search,
  ShieldQuestion,
  Trash2,
} from 'lucide-react';
import { AppNotification } from '../model';

// Localized text, icon and link for a notification — the backend stores only
// type + data, so copy lives here in both languages.
export const notificationView = (n: AppNotification, t: TFunction) => {
  const d = n.data;
  switch (n.type) {
    case 'message':
      return {
        icon: <MessageCircle />,
        text: t('notifications.message', {
          name: d.from_name,
          title: d.listing_title ?? '',
        }),
        detail: d.preview as string,
        href: `/messages/${d.conversation_id}`,
      };
    case 'interest':
      return {
        icon: <Heart />,
        text: t('notifications.interest', {
          name: d.from_name,
          title: d.listing_title,
        }),
        href: `/animal/${d.listing_id}`,
      };
    case 'saved_search_match':
      return {
        icon: <Search />,
        text: t('notifications.savedSearch', {
          title: d.listing_title,
          search: d.saved_search_name,
        }),
        href: `/animal/${d.listing_id}`,
      };
    case 'listing_hidden':
      return {
        icon: <EyeOff />,
        text: t('notifications.listingHidden', { title: d.listing_title }),
        href: '/profile',
      };
    case 'listing_removed':
      return {
        icon: <Trash2 />,
        text: t('notifications.listingRemoved', { title: d.listing_title }),
        href: '/profile',
      };
    case 'shelter_verified':
      return {
        icon: <BadgeCheck />,
        text: t('notifications.shelterVerified', { name: d.shelter_name }),
        href: `/users/${d.user_id}`,
      };
    case 'shelter_rejected':
      return {
        icon: <BadgeX />,
        text: t('notifications.shelterRejected', { name: d.shelter_name }),
        href: '/profile?tab=settings',
      };
    case 'shelter_application':
      return {
        icon: <ShieldQuestion />,
        text: t('notifications.shelterApplication', { name: d.shelter_name }),
        href: '/admin?tab=shelters',
      };
    case 'listing_pending':
      return {
        icon: <Hourglass />,
        text: t('notifications.listingPending', {
          title: d.listing_title,
          name: d.from_name,
        }),
        href: '/admin?tab=approvals',
      };
    case 'listing_photos_changed':
      return {
        icon: <Images />,
        text: t('notifications.listingPhotosChanged', {
          title: d.listing_title,
          name: d.from_name,
        }),
        href: `/admin?tab=pets&pet=${d.listing_id}`,
      };
    case 'listing_approved':
      return {
        icon: <CircleCheck />,
        text: t('notifications.listingApproved', { title: d.listing_title }),
        href: `/animal/${d.listing_id}`,
      };
    case 'listing_rejected':
      return {
        icon: <CircleX />,
        text: t('notifications.listingRejected', { title: d.listing_title }),
        detail: (d.reason as string) ?? undefined,
        href: `/animal/${d.listing_id}`,
      };
    case 'adoption_followup':
      return {
        icon: <PawPrint />,
        text: t('notifications.adoptionFollowup', { title: d.listing_title }),
        href: `/animal/${d.listing_id}#update`,
      };
    case 'adoption_story_prompt':
      return {
        icon: <PawPrint />,
        text: t('notifications.adoptionStoryPrompt', {
          title: d.listing_title,
        }),
        href: `/animal/${d.listing_id}`,
      };
    case 'adopter_update':
      return {
        icon: <HeartHandshake />,
        text: t('notifications.adopterUpdate', {
          title: d.listing_title,
          name: d.from_name,
        }),
        href: `/animal/${d.listing_id}`,
      };
    case 'shelter_donation_changed':
      return {
        icon: <HandCoins />,
        text: t('notifications.shelterDonationChanged', {
          name: d.shelter_name,
        }),
        href: `/users/${d.user_id}#doniraj`,
      };
    default:
      return {
        icon: <Bell />,
        text: t('notifications.generic'),
        href: '/notifications',
      };
  }
};
