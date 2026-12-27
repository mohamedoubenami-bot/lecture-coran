#!/bin/bash
# Mise en ligne. S'arrête si un seul caractère du Coran affiché diffère de la source.
set -e
cd /home/user/app; python3 -I src/tajwid_pose.py > /dev/null; python3 src/build.py; node src/cours_test.js; node src/coherence_test.js; node src/aff_test.js; node src/texte_test.cjs; node src/masque_test.cjs; node src/source_test.cjs
P=/mnt/project-files/application-coran; G=/home/user/lecture-coran; mkdir -p $P/code/build
cp dist/lecture-du-coran.html $P/; cp src/* $P/code/src/; cp src/* $G/src/; cp build/source.json build/amiri-quran.woff2 build/UthmanicHafs1Ver18.woff2 build/qpc_hafs.json build/tajwid_source.json $P/code/build/
python3 src/tete.py; cp dist/version.txt $G/; cp $G/index.html $P/site-git/index.html
cp icone/* $G/; mkdir -p $P/code/icone; cp icone/* $P/code/icone/; cp icone/* $P/site-git/
cd $G; git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01NGqTTNsHyyoAFzZDPe2G29"
git push -q origin main; git rev-parse HEAD
