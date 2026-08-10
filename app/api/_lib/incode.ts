const getRequiredEnv = (value: string | undefined, name: string) => {
  if (!value) {
    throw new Error(`${name} is not set`);
  }

  return value;
};

const getApiBaseUrl = () => getRequiredEnv(process.env.INCODE_API_URL, "INCODE_API_URL");

const getApiHeaders = (token?: string) => ({
  "Content-Type": "application/json",
  "api-version": "1.0",
  "x-api-key": getRequiredEnv(process.env.INCODE_API_KEY, "INCODE_API_KEY"),
  ...(token ? { "X-Incode-Hardware-Id": token } : {}),
});

const postJson = async <T>(path: string, body: unknown, token?: string): Promise<T> => {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: "POST",
    headers: getApiHeaders(token),
    body: JSON.stringify(body),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Request failed with code ${response.status}`);
  }

  return data as T;
};

const getJson = async <T>(path: string, token: string): Promise<T> => {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: "GET",
    headers: getApiHeaders(token),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Request failed with code ${response.status}`);
  }

  return data as T;
};

export { getJson, postJson };
export { getRequiredEnv };
