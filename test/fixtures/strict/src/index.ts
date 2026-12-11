// Must fail: with noUncheckedIndexedAccess, list[0] is `string | undefined`.
const list: string[] = [];
export const first: string = list[0];
