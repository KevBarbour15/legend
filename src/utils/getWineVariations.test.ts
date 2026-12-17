import assert from "node:assert/strict";
import test from "node:test";
import type { CatalogObject } from "square";
import { getWineVariations } from "./getWineVariations.ts";

function variation(name: string, amount: number): CatalogObject {
  return {
    id: name,
    type: "ITEM_VARIATION",
    itemVariationData: { name, priceMoney: { amount: BigInt(amount) } },
  };
}

test("pairs a Square-generated glass variation with its Regular bottle", () => {
  const bottle = variation("Regular", 4400);
  const glass = variation("Regular - Glass", 1400);

  assert.deepEqual(getWineVariations([bottle, glass]), {
    primary: glass,
    bottle,
  });
});

test("finds the pour and bottle regardless of catalog order", () => {
  const pour = variation(" Pour ", 1600);
  const bottle = variation("BOTTLE", 4800);

  assert.deepEqual(getWineVariations([bottle, pour]), {
    primary: pour,
    bottle,
  });
});

test("uses Square's stock conversion when the bottle has a custom name", () => {
  const bottle = variation("750 ml", 4400);
  const glass = variation("Glass", 1400);
  glass.itemVariationData!.stockableConversion = {
    stockableItemVariationId: bottle.id,
    stockableQuantity: "1",
    nonstockableQuantity: "5",
  };

  assert.deepEqual(getWineVariations([bottle, glass]), {
    primary: glass,
    bottle,
  });
});

test("preserves a single price without inventing a second option", () => {
  for (const name of ["Regular", "Bottle", "Glass"]) {
    const primary = variation(name, 1000);
    assert.deepEqual(getWineVariations([primary]), {
      primary,
      bottle: undefined,
    });
  }
});
