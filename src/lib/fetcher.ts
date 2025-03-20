// eslint-disable-next-line @typescript-eslint/no-unsafe-argument
export const fetcher = (...args: [RequestInfo, RequestInit?]) =>
  fetch(...args).then((res) => res.json());
