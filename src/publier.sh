#!/bin/bash
# Mise en ligne. S'arrête si un seul caractère du Coran affiché diffère de la source.
set -e
cd /home/user/app; python3 src/build.py; node src/texte_test.cjs
P=/mnt/project-files/application-coran; G=/home/user/lecture-coran; mkdir -p $P/code/build
cp dist/lecture-du-coran.html $P/; cp src/* $P/code/src/; cp src/* $G/src/; cp build/source.json build/amiri-quran.woff2 $P/code/build/
sed '0,/<\/title>/s//<\/title><meta name="robots" content="noindex">/' dist/lecture-du-coran.html > $G/index.html; cp $G/index.html $P/site-git/index.html
cd $G; git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01NGqTTNsHyyoAFzZDPe2G29"
git push -q origin main; git rev-parse HEAD
