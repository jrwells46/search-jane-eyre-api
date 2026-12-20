export const convertDates = (dto: unknown): unknown => {
  if (dto instanceof Date) {
    return dto.toISOString();
  }

  if (Array.isArray(dto)) {
    return dto.map((element) => convertDates(element));
  }

  if (dto !== null && typeof dto === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      result[key] = convertDates(value);
    }
    return result;
  }

  return dto;
};
