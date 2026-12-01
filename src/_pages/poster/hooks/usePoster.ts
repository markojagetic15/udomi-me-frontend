import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { firstImage, isPetProfile, useGetListing } from '_entities/listing';

// Printable A4 poster for a lost/found listing: photo, details, contact,
// tear-off phone strips and a QR code back to the listing.
export const usePoster = () => {
  const { id } = useParams<{ id: string }>();
  const { getListing } = useGetListing(id);
  const listing = getListing.data?.listing;
  const url = `${window.location.origin}/animal/${id}`;
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 360, errorCorrectionLevel: 'M' })
      .then(setQr)
      .catch(() => setQr(null));
  }, [url]);

  return {
    listing,
    isLoading: getListing.isLoading,
    // Posters are for the lost & found board only.
    unavailable:
      getListing.isError || (!!listing && isPetProfile(listing.listing_type)),
    image: listing ? firstImage(listing) : null,
    qr,
    url,
    shortUrl: url.replace(/^https?:\/\//, ''),
    print: () => window.print(),
  };
};
