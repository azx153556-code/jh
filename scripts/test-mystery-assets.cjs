const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript')
const m={exports:{}}
new Function('module','exports',ts.transpileModule(fs.readFileSync('lib/mystery-content.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports)
const files=new Set()
for(const [game,story] of Object.entries(m.exports.STORIES))for(const [i,ch] of story.chapters.entries())for(const role of ['J','Y']){
 files.add('public/mystery/locations/'+game+'-'+(i+1)+'-'+role+'.webp')
 for(const [j] of ch[role].clues.entries())files.add('public/mystery/clues/'+game+'-'+(i+1)+'-'+role+'-'+(j+1)+'.webp')
}
assert.equal(files.size,96)
for(const f of files){const b=fs.readFileSync(f);assert(b.length>3000,f);assert.equal(b.toString('ascii',0,4),'RIFF',f);assert.equal(b.toString('ascii',8,12),'WEBP',f)}
console.log('96 distinct visual assets matched to exact games, chapters, roles and evidence indices: PASS')
