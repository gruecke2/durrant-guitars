#!/bin/bash

# ─────────────────────────────────────────────────────
#  Durrant Guitars — Save & Deploy
#  Pushing master to GitHub makes Vercel publish the site.
#  Run this after making changes in the Keystatic admin
# ─────────────────────────────────────────────────────

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   Durrant Guitars — Save & Deploy     ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════╝${NC}"
echo ""

# Only master is published
if [ "$(git branch --show-current)" != "master" ]; then
    echo -e "${RED}✗ You're not on the master branch, so this wouldn't go live. Run: git switch master${NC}"
    exit 1
fi

# Get edits made online first, so they aren't left behind
echo -e "${YELLOW}⬇ Getting the latest edits from GitHub...${NC}"
git pull --rebase --autostash
echo ""

# Step 0: Make sure the site builds before saving or publishing anything
echo -e "${YELLOW}🔧 Checking that the site builds...${NC}"
if ! bun run build; then
    echo -e "${RED}✗ The site didn't build, so nothing was saved or published.${NC}"
    echo -e "${RED}  Your edits are still on this computer. Send Garret the message above.${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Site builds${NC}"
echo ""

# Step 1: Check for changes
# (git status, unlike git diff, also sees brand-new files such as an added guitar)
if [ -z "$(git status --porcelain)" ]; then
    echo -e "${YELLOW}No new changes on this computer.${NC}"
else
    # Show what changed
    echo -e "${YELLOW}📝 Changes detected:${NC}"
    git status --short
    echo ""

    # Step 2: Stage and commit
    read -p "Commit message (or press Enter for default): " MSG
    MSG=${MSG:-"Update site content $(date +%Y-%m-%d)"}

    git add -A
    git commit -m "$MSG"
    echo ""
    echo -e "${GREEN}✓ Changes saved to Git${NC}"
fi

# Step 3: Push to GitHub (also retries a push that failed last time)
echo -e "${YELLOW}⬆ Pushing to GitHub...${NC}"
git push
echo -e "${GREEN}✓ Pushed to GitHub${NC}"
echo ""

echo ""
echo -e "${GREEN}═══════════════════════════════════════${NC}"
echo -e "${GREEN}  ✅ Pushed! Live in a few minutes.     ${NC}"
echo -e "${GREEN}═══════════════════════════════════════${NC}"
echo ""
