export const replaceJson = (obj: any, replaceText: string): any => {
  if (obj === null) return null;

  switch (typeof obj) {
    case 'string':
      return replaceText;
    case 'number':
      return 0;
    case 'boolean':
      return true;
    case 'object':
      if (Array.isArray(obj)) {
        return obj.map(item => replaceJson(item, replaceText));
      }
      const newObj: { [key: string]: any } = {};
      for (const key in obj) {
        newObj[key] = replaceJson(obj[key], replaceText);
      }
      return newObj;
    default:
      return obj;
  }
};

export function trimJson(obj: any, limit: number): any {
  if (Array.isArray(obj)) {
    return obj.slice(0, limit).map((item) => trimJson(item, limit));
  } else if (obj !== null && typeof obj === "object") {
    const result: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      result[key] = trimJson(obj[key], limit);
    }
    return result;
  }
  return obj;
}