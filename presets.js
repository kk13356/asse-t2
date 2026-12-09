export function filterPresets(items,search='',order='created') {
  const query=search.trim().toLocaleLowerCase();
  const list=items.filter(item=>`${item.name} ${item.prompt}`.toLocaleLowerCase().includes(query));
  return order==='name'?list.sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true,sensitivity:'base'})):list;
}
export function deleteCharacters(state,ids) {
  const removed=new Set(ids),remaining=state.characters.filter(c=>!removed.has(c.id));
  if(!remaining.length)throw Error('캐릭터 프리셋은 하나 이상 남겨 주세요.');
  state.characters=remaining;
  state.selectedCharacters=state.selectedCharacters.filter(id=>!removed.has(id));
  if(removed.has(state.selectedCharacter))state.selectedCharacter=remaining[0].id;
  for(const id of removed)delete state.assignments[id];
  if(!state.reference.items.length&&!remaining.some(c=>state.selectedCharacters.includes(c.id)&&c.references?.length))state.reference.enabled=false;
}
export function expressionGroups(state,defaults=[]) {
  return [...new Set([...defaults,...state.expressions.map(e=>e.group||'기타')])];
}
