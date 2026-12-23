export function withinLength(generate: () => string, maxLength: number): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const value = generate();
    if (value.length <= maxLength) {
      return value;
    }
  }
  return generate().slice(0, maxLength);
}
