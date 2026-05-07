import { describe, expect, it } from "vitest";

import { assertExactProductShape, sanitizeProduct } from "../lib/product-shape";

describe("product shape", () => {
  it("keeps exact API product keys", () => {
    const output = assertExactProductShape({
      itemname: "Honda Civic",
      category: "Cars",
      image:
        "https://images10.gaadi.com/usedcar_image/5247609/original/processed_50a4a83c-3124-4bde-982c-ab0888306cfb.jpg?imwidth=930",
      itemprops: [{ label: "Hybrid", value: "Available" }],
    });

    expect(Object.keys(output).sort()).toEqual([
      "category",
      "image",
      "itemname",
      "itemprops",
    ]);
    expect(output).toEqual({
      itemname: "Honda Civic",
      category: "Cars",
      image:
        "https://images10.gaadi.com/usedcar_image/5247609/original/processed_50a4a83c-3124-4bde-982c-ab0888306cfb.jpg?imwidth=930",
      itemprops: [{ label: "Hybrid", value: "Available" }],
    });
  });

  it("sanitizes invalid fields and keeps required structure", () => {
    const output = sanitizeProduct({
      itemname: "Demo",
      category: "",
      image: "",
      itemprops: [{ label: "One", value: "Two" }, { label: "", value: "Nope" }],
    });

    expect(output).not.toBeNull();
    expect(output?.itemname).toBe("Demo");
    expect(output?.category).toBe("Uncategorized");
    expect(Array.isArray(output?.itemprops)).toBe(true);
    expect(output?.itemprops).toEqual([{ label: "One", value: "Two" }]);
  });
});
