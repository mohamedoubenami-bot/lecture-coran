#!/bin/bash
# Mise en ligne. S'arrête si un seul caractère du Coran affiché diffère de la source.
set -e
cd /home/user/app; python3 -I src/api_test.py; python3 -I src/tajwid_pose.py > /dev/null; python3 -I src/couleurs_mots.py; node src/donnees.js; python3 src/build.py
node src/cours_test.js; node src/coherence_test.js; node src/aff_test.js
# en trois temps : trop d'essais lourds ensemble font expirer les attentes
node src/texte_test.cjs
deux() { K=0; "$1" > /tmp/p1 & A=$!; "$2" > /tmp/p2 & B=$!; wait $A || K=1; wait $B || K=1; cat /tmp/p1 /tmp/p2; [ $K = 0 ]; }
a1() { node src/source_test.cjs && node src/masque_test.cjs; }; a2() { node src/reseau_test.cjs; }; a3() { node src/altere_test.cjs; }; a4() { node src/fiche_test.cjs && node src/liste_test.cjs; }
deux a1 a2
deux a3 a4
a5() { node src/milieu_test.cjs; }; a6() { node src/nuit_sourate_test.cjs && node src/profils_test.cjs; }
deux a5 a6
node src/mots_api_test.cjs; node src/regle_test.cjs; a7() { node src/mots_test.cjs; }; a8() { node src/nuit_tajwid_test.cjs; }
deux a7 a8
P=/mnt/project-files/application-coran; G=/home/user/lecture-coran; mkdir -p $P/code/build
cp dist/lecture-du-coran.html $P/; cp src/* $P/code/src/; cp src/* $G/src/; cp build/source.json build/amiri-quran.woff2 build/UthmanicHafs1Ver18.woff2 build/qpc_hafs.json build/tajwid_source.json $P/code/build/
python3 src/tete.py; cp dist/version.txt $G/; cp $G/index.html $P/site-git/index.html
cp icone/* $G/; mkdir -p $P/code/icone; cp icone/* $P/code/icone/; cp icone/* $P/site-git/
cd $G; git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01NGqTTNsHyyoAFzZDPe2G29"
git push -q origin main; git rev-parse HEAD
