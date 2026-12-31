#!/bin/sh
# Copies the commits made on main since the last publication onto the public
# branch, keeping each commit's message, author and dates. The public branch
# has none of the upstream project's history, so main itself is never pushed.
#
#   sh bin/publish-public.sh        then   git push origin public:main
#
# The local branch published-main marks the last main commit copied.
set -e

git rev-parse -q --verify public >/dev/null || { echo "No public branch: see MAINTAINING.md." >&2; exit 1; }
git rev-parse -q --verify published-main >/dev/null || { echo "No published-main marker: see MAINTAINING.md." >&2; exit 1; }
[ "$(git rev-list --merges --count published-main..main)" = "0" ] || { echo "Merge commits since the last publication: copy them by hand." >&2; exit 1; }

prev=$(git rev-parse public)
count=0
for c in $(git rev-list --reverse published-main..main); do
  export GIT_AUTHOR_NAME="$(git log -1 --format=%an "$c")" GIT_AUTHOR_EMAIL="$(git log -1 --format=%ae "$c")" GIT_AUTHOR_DATE="$(git log -1 --format=%aI "$c")"
  export GIT_COMMITTER_NAME="$(git log -1 --format=%cn "$c")" GIT_COMMITTER_EMAIL="$(git log -1 --format=%ce "$c")" GIT_COMMITTER_DATE="$(git log -1 --format=%cI "$c")"
  prev=$(git log -1 --format=%B "$c" | git commit-tree "$c^{tree}" -p "$prev" -F -)
  count=$((count + 1))
done

[ "$(git rev-parse "$prev^{tree}")" = "$(git rev-parse 'main^{tree}')" ] || { echo "The public branch's files don't match main: nothing changed." >&2; exit 1; }
git branch -f public "$prev"
git branch -f published-main main
echo "Copied $count commit(s). Now run: git push origin public:main"
