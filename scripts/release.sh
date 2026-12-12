#!/usr/bin/env bash
# Usage: npm run release -- <patch|minor|major|x.y.z>
# Bumps package.json + package-lock.json, commits, tags vX.Y.Z, then (after
# confirmation) pushes master and the tag. The tag push triggers the deploy workflow.
set -euo pipefail

bump="${1:-}"
if [ -z "$bump" ]; then
  echo "Usage: npm run release -- <patch|minor|major|x.y.z>" >&2
  exit 1
fi

branch="$(git rev-parse --abbrev-ref HEAD)"
if [ "$branch" != "master" ]; then
  echo "Release from master (currently on $branch)." >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "Working tree is not clean." >&2
  exit 1
fi

git fetch --quiet origin master --tags
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/master)" ]; then
  echo "master is not in sync with origin/master. Pull or push first." >&2
  exit 1
fi

npx tsc -b
npm run lint
npm run format:check

npm version "$bump" --no-git-tag-version >/dev/null
version="$(node -p "require('./package.json').version")"
tag="v$version"

if git rev-parse -q --verify "refs/tags/$tag" >/dev/null; then
  git checkout -- package.json package-lock.json
  echo "Tag $tag already exists." >&2
  exit 1
fi

git add package.json package-lock.json
git commit -m "chore: release $tag"
git tag -a "$tag" -m "$tag"

echo
read -r -p "Push master and $tag to origin (deploys to production)? [y/N] " answer
if [ "$answer" = "y" ] || [ "$answer" = "Y" ]; then
  git push --atomic origin master "$tag"
else
  echo "Not pushed. To undo: git tag -d $tag && git reset --hard HEAD~1"
fi
