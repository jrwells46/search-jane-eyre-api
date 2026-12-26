export const filterMockByIndex =
  <ItemType>(mock: ItemType[]) =>
  (...indexes: number[]) =>
    mock.filter((item, index) => indexes.includes(index));
