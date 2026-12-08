export const DEFAULT_FILENAME_LABELS = {
  '평온':'neutral','미소':'smile','활짝 웃음':'laugh','화남':'angry','슬픔':'sad','울음':'cry',
  '놀람':'surprised','무표정':'expressionless','수줍음':'shy','당황':'embarrassed',
  '자신만만':'smug','삐침':'pout','걱정':'worried','의심':'suspicious','지침':'tired',
  '졸림':'sleepy','윙크':'wink','결의':'determined','손 흔들기':'wave','팔짱':'crossed_arms',
  '생각 중':'thinking','손가락 하트':'finger_heart','브이':'peace','가리키기':'pointing',
  '인사':'bow','허리에 손':'hands_on_hips','어깨 으쓱':'shrug','응원':'cheer',
};

export function filenameLabel(expression) {
  return expression.filenameLabel?.trim() || DEFAULT_FILENAME_LABELS[expression.name] || expression.name || 'expression';
}

export function filenamePart(value) {
  const part=String(value??'').trim().replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g,'_').replace(/[. ]+$/g,'').slice(0,80).replace(/[. ]+$/g,'');
  if(!part||/^\.+$/.test(part))return 'asset';
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)?'_'+part:part;
}

export function resultFilename(result) {
  if(result.filename)return result.filename;
  const label=filenameLabel({name:result.expressionName,filenameLabel:result.filenameLabel});
  const extension=result.blob?.type==='image/webp'?'webp':result.blob?.type==='image/jpeg'?'jpg':'png';
  return `${filenamePart(result.characterName)}_${filenamePart(label)}.${extension}`;
}

// Allocate against the whole saved gallery, including previous batches and custom labels.
export function allocateFilename(result,existing) {
  const desired=resultFilename({...result,filename:undefined});
  const names=new Set(existing.map(r=>resultFilename(r).toLowerCase()));
  if(!names.has(desired.toLowerCase()))return desired;
  const dot=desired.lastIndexOf('.'),base=desired.slice(0,dot),ext=desired.slice(dot);
  let n=2;while(names.has(`${base}_${n}${ext}`.toLowerCase()))n++;
  return `${base}_${n}${ext}`;
}

export function migrateResultFilenames(results) {
  const allocated=results.filter(result=>result.filename);
  for(const result of results){if(!result.filename)result.filename=allocateFilename(result,allocated);allocated.push(result);}
  return results;
}
