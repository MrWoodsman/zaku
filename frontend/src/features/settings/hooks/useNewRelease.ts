import { useQuery } from "@tanstack/react-query";
import { LATEST_VERSION } from "@/config/changelog";

const REPO = "MrWoodsman/zaku";
// Tags, not GitHub Releases - the same thing update.sh installs
const TAGS_URL = `https://api.github.com/repos/${REPO}/git/matching-refs/tags/v`;
// GitHub allows 60 anonymous requests an hour per IP, and releases are rare anyway
const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;

const parseVersion = (version: string) => version.split(".").map(Number);

const compareVersions = (a: string, b: string) => {
  const [left, right] = [parseVersion(a), parseVersion(b)];
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
};

async function fetchNewestVersion() {
  const response = await fetch(TAGS_URL);
  if (!response.ok) throw new Error(`GitHub: ${response.status}`);
  const refs: { ref: string }[] = await response.json();

  const versions = refs
    .map(({ ref }) => /^refs\/tags\/v(\d+\.\d+\.\d+)$/.exec(ref)?.[1])
    .filter((version) => version !== undefined)
    .sort(compareVersions);

  return versions.at(-1) ?? null;
}

// The release waiting to be installed on the server, or null when there is none - also when
// GitHub can't be reached, because this is only a hint
export function useNewRelease() {
  const { data: newest } = useQuery({
    queryKey: ["newestRelease"],
    queryFn: fetchNewestVersion,
    staleTime: CHECK_EVERY_MS,
    gcTime: CHECK_EVERY_MS,
    retry: false,
  });

  if (!newest || compareVersions(newest, LATEST_VERSION) <= 0) return null;

  return { version: newest, url: `https://github.com/${REPO}/releases/tag/v${newest}` };
}
