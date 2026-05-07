export type ProductProp = {
  label: string;
  value: string;
};

export type Product = {
  itemname: string;
  category: string;
  image: string;
  itemprops: ProductProp[];
};

export type ProductWithSlug = Product & { slug: string };
