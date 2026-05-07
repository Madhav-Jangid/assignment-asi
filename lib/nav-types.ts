export type NavProduct = {
  itemname: string;
  slug: string;
  image: string;
};

export type NavCategory = {
  name: string;
  slug: string;
  products: NavProduct[];
};
