const DEFAULT_ORIGIN = 'http://localhost:5000';

export const withImageBase = (inputPath) => {
  if (!inputPath) {
    return '';
  }

  if (/^https?:/i.test(inputPath)) {
    return inputPath;
  }

  const origin = process.env.REACT_APP_API_ORIGIN || DEFAULT_ORIGIN;
  const normalized = inputPath.startsWith('/') ? inputPath : `/${inputPath}`;
  return `${origin}${normalized}`;
};
