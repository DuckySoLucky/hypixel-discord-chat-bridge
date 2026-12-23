import { Filter } from "bad-words";

function createMessageFilter(customWords: string[] = []): Filter {
  // bad-words drops separators unless captured; keep the regex non-global so clean() does not leak lastIndex between calls.
  const filter = new Filter({ splitRegex: /(\b|_)/ });
  filter.addWords(...customWords);
  return filter;
}

export default createMessageFilter;
