import { Fn } from "@/types/types";

const AppEnv = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ToUrlFn<T extends any[]> = Fn<T, string>;

/**
 * This is the one function that should be used by almost all modules.
 * This one will let each module get a full url of the endpoints that they need.
 */
export function toUrls<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ParamType extends any[],
  EndpointsType extends Record<string, string | ToUrlFn<ParamType>>,
>(baseEndpoints: EndpointsType) {
  const result = Object.keys(baseEndpoints).reduce(
    (result, key) => {
      const endpoint = baseEndpoints[key];

      if (typeof endpoint === "string") {
        result[key] = () => {
          return `${AppEnv.apiBaseUrl}${endpoint}`;
        };
      }

      if (typeof endpoint === "function") {
        result[key] = (...args: Parameters<typeof endpoint>) => {
          return `${AppEnv.apiBaseUrl}${endpoint(...args)}`;
        };
      }

      return result;
    },
    {} as Record<string, ToUrlFn<ParamType>>,
  );

  return result as Record<keyof EndpointsType, ToUrlFn<ParamType>>;
}
