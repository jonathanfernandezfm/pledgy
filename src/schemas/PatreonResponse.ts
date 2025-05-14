export interface PatreonResponse<T> {
  data: T;
  included: any[];
  meta: {
    pagination: {
      cursors: object;
      total: number;
    };
  };
}
