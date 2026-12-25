/// <reference types="@cloudflare/workers-types" />

interface Env {
  REPORTS: KVNamespace;
  LIMIT: RateLimit;
  /** Higher, because reading a mailing list takes one request for each message. */
  ARCHIVE_LIMIT: RateLimit;
  /** Optional. With it, summaries and reply drafts come from a model hosted by Adaption. */
  ADAPTION_API_KEY?: string;
}
