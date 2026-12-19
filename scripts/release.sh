#!/bin/sh
# Makes a Pier Server release on GitHub. Servers on the Beta channel get betas, all get public ones.
#
#   scripts/release.sh beta   [version] [--notes-file=FILE] [--dry-run]   pre-release vX.Y.Z-beta.N
#   scripts/release.sh public [version] [--notes-file=FILE] [--dry-run]   normal release vX.Y.Z, marked latest
#
# Without a version: beta goes 1.2.0 -> 1.3.0-beta.1 -> 1.3.0-beta.2, public goes 1.3.0-beta.2 -> 1.3.0
# and 1.3.0 -> 1.3.1. The asset is the source tarball GitHub makes for the tag; servers download it
# with scripts/self-update.*.
#
# It refuses to run for real unless HARBOR_RELEASE_OK=1 is set, so nobody releases by accident.
# --dry-run prints every step and changes nothing.
set -eu
cd "$(dirname "$0")/.."

channel="" version="" dry="" notes_file=""
for arg in "$@"; do
  case $arg in
    beta|public) channel=$arg ;;
    --dry-run) dry=1 ;;
    --notes-file=*) notes_file=${arg#*=} ;;
    -h|--help) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    [0-9]*) version=$arg ;;
    *) echo "Unknown: $arg (try --help)" >&2; exit 2 ;;
  esac
done
[ -n "$channel" ] || { echo "Say beta or public: scripts/release.sh beta --dry-run" >&2; exit 2; }
if [ -z "$dry" ] && [ "${HARBOR_RELEASE_OK:-}" != 1 ]; then
  echo "This makes a real GitHub release. Run with --dry-run, or set HARBOR_RELEASE_OK=1 if you mean it." >&2
  exit 2
fi

step() { printf '\n> %s\n' "$*"; }
run() {
  printf '  $ %s\n' "$*"
  [ -n "$dry" ] || "$@"
}

current=$(node -p 'require("./package.json").version')
if [ -z "$version" ]; then
  version=$(node --input-type=module -e "import { nextVersion } from './src/updates.js'; console.log(nextVersion(process.argv[1], process.argv[2]))" "$current" "$channel")
fi
node --input-type=module -e "
import { compareVersions, isBeta, parseVersion } from './src/updates.js';
const [now, next, channel] = process.argv.slice(1);
const stop = (why) => { console.error(why); process.exit(1); };
if (!parseVersion(next)) stop(next + ' is not a version like 1.2.3 or 1.2.3-beta.4.');
if (isBeta(next) !== (channel === 'beta')) stop(channel === 'beta' ? 'A beta needs -beta.N at the end.' : 'A public version has no -beta part.');
if (compareVersions(next, now) <= 0) stop(next + ' is not newer than ' + now + '.');
" "$current" "$version" "$channel"
tag="v$version"
if git rev-parse -q --verify "refs/tags/$tag" >/dev/null || git ls-remote --exit-code --tags origin "$tag" >/dev/null 2>&1; then
  echo "$tag already exists." >&2
  exit 1
fi

echo "Pier Server $current -> $version ($channel, tag $tag)$( [ -n "$dry" ] && echo ', dry run')"

step "The working copy has to be clean, so only the version change goes into the release commit"
if [ -n "$(git status --porcelain)" ]; then
  if [ -n "$dry" ]; then echo "  (not clean now: a real run would stop here)"; else echo "Commit or put away your changes first." >&2; exit 1; fi
fi
branch=$(git branch --show-current)
echo "  branch: $branch"

step "Set the version in package.json and package-lock.json"
run npm version "$version" --no-git-tag-version --allow-same-version

step "Run the tests"
if [ -n "$dry" ]; then
  echo "  $ npm test   (skipped in a dry run; a real run stops if they fail)"
else
  npm test
fi

step "Commit the version change and push its tag"
run git add package.json package-lock.json
git diff --cached --quiet || run git commit -m "Pier Server $version"
run git tag -a "$tag" -m "Pier Server $version"
run git push origin "$tag"

step "Make the GitHub release, then push main, so its links never point at a missing release"
notes="Pier Server $version. Servers update with scripts/self-update.sh (or .ps1), or by themselves with the scheduled update task."
set -- --repo dynnx/pier-server --verify-tag
if [ -n "$notes_file" ]; then set -- "$@" --notes-file "$notes_file"; else set -- "$@" --notes "$notes" --generate-notes; fi
if [ "$channel" = beta ]; then set -- "$@" --title "Pier Server $version (beta)" --prerelease; else set -- "$@" --title "Pier Server $version" --latest; fi
run gh release create "$tag" "$@"
run git push origin HEAD:refs/heads/main

step "Done"
echo "  Servers on the $channel channel see $version at their next check (every 6 hours, or Check now)."
