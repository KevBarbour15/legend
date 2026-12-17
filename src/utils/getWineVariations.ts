import type { CatalogObject } from "square";

export function getWineVariations(variations: CatalogObject[]) {
  const getName = (variation: CatalogObject) =>
    variation.itemVariationData?.name?.trim().toLowerCase() ?? "";

  const glass = variations.find((variation) =>
    /^(glass|pour|by the glass)$|-\s*(glass|pour)$/.test(getName(variation)),
  );
  const namedBottle = variations.find(
    (variation) => getName(variation) === "bottle",
  );

  if (!glass) {
    // Keep the existing primary price for wines without a named glass option.
    const primary = variations.at(0);
    return {
      primary,
      bottle: namedBottle === primary ? undefined : namedBottle,
    };
  }

  // Square can leave the stockable bottle named "Regular" and name the
  // sell-by variation "Regular - Glass".
  const bottleId =
    glass.itemVariationData?.stockableConversion?.stockableItemVariationId;
  const stockableVariation = bottleId
    ? variations.find((variation) => variation.id === bottleId)
    : undefined;
  const bottle =
    namedBottle ??
    stockableVariation ??
    variations.find((variation) => getName(variation) === "regular");

  return { primary: glass, bottle };
}
