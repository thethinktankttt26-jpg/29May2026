import { readFile } from "fs/promises";

import {
  extractMicroChange,
} from "./microChangeExtractor";

async function runTest() {
  const html = await readFile(
    "services/extraction/acquisition/fixtures/next-product-st056123.html",
    "utf8",
  );

  const soldOut =
    extractMicroChange(
      html,
      "M Short",
    );

  console.log(
    "\n===== M SHORT =====",
  );
  console.log(soldOut);

  if (soldOut.price !== 8) {
    throw new Error(
      `Expected price 8, received ${soldOut.price}`,
    );
  }

  if (
    soldOut.requestedSizeStock !==
    "OUT_OF_STOCK"
  ) {
    throw new Error(
      `Expected M Short to be OUT_OF_STOCK, received ${soldOut.requestedSizeStock}`,
    );
  }

  const inStock =
    extractMicroChange(
      html,
      "M Reg",
    );

  console.log(
    "\n===== M REG =====",
  );
  console.log(inStock);

  if (inStock.price !== 8) {
    throw new Error(
      `Expected price 8, received ${inStock.price}`,
    );
  }

  if (
    inStock.requestedSizeStock !==
    "IN_STOCK"
  ) {
    throw new Error(
      `Expected M Reg to be IN_STOCK, received ${inStock.requestedSizeStock}`,
    );
  }

  const notFound =
    extractMicroChange(
      html,
      "M Long",
    );

  console.log(
    "\n===== M LONG / NOT FOUND =====",
  );
  console.log(notFound);

  if (notFound.matched !== false) {
    throw new Error(
      "Expected M Long to be NOT_FOUND.",
    );
  }

  if (notFound.requestedSizeStock !== null) {
    throw new Error(
      `Expected NOT_FOUND stock to be null, received ${notFound.requestedSizeStock}`,
    );
  }

  console.log(
    "\nMICRO CHANGE EXTRACTION TEST PASSED",
  );
}

runTest();
