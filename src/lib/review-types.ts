export type Review = {
  id: string;
  name: string;
  project: string;
  comment: string;
  /** 1 to 5; absent on reviews saved before ratings existed. */
  rating?: number;
  createdAt: string;
};
