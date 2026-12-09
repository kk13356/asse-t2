import {estimateAnlas} from './cost.js?v=1.4.0';
import {loadCostAccount,pendingVibeEncodes} from './api.js?v=1.4.0';
import {modelOf} from './core.js?v=1.4.0';

const amount=value=>value.min===value.max?String(value.min):`${value.min}–${value.max}`;
export function costMarkup(estimate,{loading=false,failed=false,connected=false}={}) {
  const accountNote=!connected?'API 연결 전 · 무료 혜택 미확인':loading?'계정 혜택 확인 중…':failed?'계정 혜택을 확인하지 못해 비용 범위로 표시합니다.':'';
  const refresh=`<button class="text-button" data-action="refresh-cost" ${loading||!connected?'disabled':''}>계정 혜택 새로고침</button>`;
  if(!estimate.available)return `<h3>예상 Anlas</h3><p class="help">${estimate.reason}</p>${refresh}`;
  const row=(label,value)=>`<div><span>${label}</span><strong>${value}</strong></div>`;
  return `<h3>예상 Anlas</h3><div class="cost-rows">
    ${row('장당 생성',`${amount(estimate.perImage)} Anlas`)}
    ${row(`전체 ${estimate.count}장`,`${amount(estimate.total)} Anlas`)}
    </div><details><summary>비용 내역</summary><div class="cost-rows">
    ${row('기본 생성 / 장',amount(estimate.base))}
    ${row('Reference 추가 / 장',estimate.reference)}
    ${row('Vibe 4장 초과 / 장',estimate.vibe)}
    ${row('Vibe 최초 인코딩 / 배치',amount(estimate.encoding))}</div></details>
    ${accountNote?`<p class="help">${accountNote}</p>`:''}
    ${estimate.freePossible&&estimate.benefit===null?'<p class="help">범위의 최솟값은 무료 생성 혜택 적용 시, 최댓값은 미적용 시 비용입니다.</p>':''}
    ${estimate.variableAllowance?'<p class="help">현재 무료 혜택 기준입니다. 배치 도중 V5 사용량 한도가 소진되면 비용이 달라질 수 있습니다.</p>':''}
    ${estimate.encoding.min!==estimate.encoding.max?'<p class="help">Vibe 인코딩은 저장된 캐시 여부에 따라 추가 비용이 달라집니다.</p>':''}
    <p class="help">예상치이며 실제 차감은 서비스 결제 기준을 따릅니다. 실패 재시도 비용은 포함하지 않습니다.</p>${refresh}`;
}

export function createCostDisplay(getState) {
  let accountKey='',account=null,loading=false,failed=false,accountRevision=0;
  let vibeKey='',pending=null,vibeRevision=0;
  const identity=s=>JSON.stringify([s.api.provider,s.api.profiles[s.api.provider].base,s.api.profiles[s.api.provider].token,s.api.profiles[s.api.provider].loginSession]);
  const connected=s=>!!s.api.profiles[s.api.provider].token.trim()&&(s.api.provider!=='shared'||s.api.profiles.shared.loginSession);
  async function refreshAccount() {
    const s=getState(),key=identity(s),revision=++accountRevision;
    accountKey=key;account=null;failed=false;loading=connected(s);paint();
    if(!loading)return;
    try {const result=await loadCostAccount(s);if(revision===accountRevision&&identity(getState())===key)account=result;}
    catch {if(revision===accountRevision)failed=true;}
    finally {if(revision===accountRevision){loading=false;update();}}
  }
  function paint() {
    const el=document.querySelector('#anlas-cost');if(!el)return;
    el.innerHTML=costMarkup(estimateAnlas(getState(),{account,pendingEncodes:pending}),{loading,failed,connected:connected(getState())});
  }
  function update() {
    if(!document.querySelector('#anlas-cost'))return;
    const s=getState();
    if(identity(s)!==accountKey)void refreshAccount();
    const key=JSON.stringify([s.api.provider,s.api.profiles[s.api.provider].base,modelOf(s),s.vibe.enabled,s.vibe.items.map(v=>[v.id,v.information])]);
    if(key!==vibeKey){
      vibeKey=key;pending=null;const revision=++vibeRevision;
      pendingVibeEncodes(s).then(n=>{if(revision===vibeRevision){pending=n;paint();}}).catch(()=>{if(revision===vibeRevision){pending=null;paint();}});
    }
    paint();
  }
  function invalidate(){accountKey='';vibeKey='';account=null;pending=null;accountRevision++;vibeRevision++;loading=false;}
  return {update,refreshAccount,invalidate};
}
