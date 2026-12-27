"""Police Amiri Quran + une règle de dessin : le texte source (Tanzil) écrit le tanwin à traits décalés en deux
caractères (tanwin + petit mîm). La police dessine cette paire comme dans le mushaf ; le texte, lui, n'est jamais touché."""
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot
from fontTools.otlLib.builder import buildLigatureSubstSubtable
f=TTFont('/tmp/npm/font/package/files/amiri-quran-arabic-400-normal.woff2')
st=buildLigatureSubstSubtable({('uni064B','uni06ED'):'uni08F0',('uni064C','uni06ED'):'uni08F1',('uni064D','uni06E2'):'uni08F2'})
g=f['GSUB'].table;l=ot.Lookup();l.LookupType=4;l.LookupFlag=0;l.SubTable=[st];l.SubTableCount=1
g.LookupList.Lookup.append(l);g.LookupList.LookupCount=n=len(g.LookupList.Lookup);k=0
for r in g.FeatureList.FeatureRecord:
  if r.FeatureTag=='ccmp': r.Feature.LookupListIndex.append(n-1);r.Feature.LookupCount=len(r.Feature.LookupListIndex);k+=1
c=[any(g.FeatureList.FeatureRecord[i].FeatureTag=='ccmp' for i in L.FeatureIndex) for s in g.ScriptList.ScriptRecord for L in [s.Script.DefaultLangSys]+[x.LangSys for x in s.Script.LangSysRecord] if L]
assert k and all(c),(k,c)
f.flavor='woff2';f.save('/home/user/app/build/amiri-quran.woff2');print('police ok',k,'ccmp')
