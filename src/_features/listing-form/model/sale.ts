// Same pattern as SELLING_WORDS in the backend (domain/listing/moderation.ts):
// private adoption posts that match go to admin review, so warn first.
const SELLING_WORDS =
  /€|\$|\b(prodajem|prodajemo|prodaja|prodaje|cijena|cijenu|cijene|eura?|kuna|kn|for sale|selling|price)\b/i;

export const looksLikeSale = (...texts: (string | null | undefined)[]) =>
  SELLING_WORDS.test(texts.filter(Boolean).join(' '));
