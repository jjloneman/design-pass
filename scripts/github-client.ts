/*
 * A small client for GitHub's REST API over Node's own `fetch`, so a workflow
 * can run it with nothing installed beside its token.
 */

/** The calls the scripts make to GitHub. Each throws when it fails. */
export type GitHubClient = {
  /** Reads every page of a list. */
  readonly list: (path: string) => Promise<unknown[]>;

  /** Reads one resource. */
  readonly read: (path: string) => Promise<unknown>;

  /** Sends a change and returns GitHub's answer. */
  readonly write: (
    method: "PATCH" | "POST",
    path: string,
    body: unknown
  ) => Promise<unknown>;
};

/** The only address the client ever calls, so the token goes nowhere else. */
const API_ROOT = "https://api.github.com";

/**
 * The most pages to read of one list: this repo's own choice, far above the 3
 * pages of releases Impeccable had in December 2026.
 */
const MAX_PAGES = 50;

/** How many items to ask for on each page, which is GitHub's most. */
const PAGE_SIZE = 100;

/** How long one request may take, in milliseconds: this repo's own choice. */
const REQUEST_TIMEOUT = 30_000;

/**
 * Builds a client.
 *
 * @param token - The token to send, or an empty one to read public data as
 * nobody.
 */
export function createClient(token: string): GitHubClient {
  /**
   * Sends one request and returns the parsed answer.
   *
   * @param method - The HTTP method.
   * @param path - The path to call, starting with a slash.
   * @param body - What to send as JSON, if anything.
   */
  const send = async (
    method: string,
    path: string,
    body?: unknown
  ): Promise<unknown> => {
    const response = await fetch(`${API_ROOT}${path}`, {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "design-pass",
        ...(token === "" ? {} : { authorization: `Bearer ${token}` }),
      },
      method,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });

    if (!response.ok) {
      throw new Error(`${method} ${path} answered ${response.status}`);
    }

    return response.json();
  };

  return {
    list: async (path) => {
      const items: unknown[] = [];
      const separator = path.includes("?") ? "&" : "?";

      for (let page = 1; page <= MAX_PAGES; page += 1) {
        const answer = await send(
          "GET",
          `${path}${separator}per_page=${PAGE_SIZE}&page=${page}`
        );

        if (!Array.isArray(answer)) {
          throw new TypeError(`GET ${path} didn't answer with a list`);
        }

        items.push(...(answer as unknown[]));

        if (answer.length < PAGE_SIZE) {
          return items;
        }
      }

      throw new Error(`GET ${path} has over ${MAX_PAGES} pages`);
    },
    read: async (path) => send("GET", path),
    write: send,
  };
}
