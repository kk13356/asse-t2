import {MODELS,modelOf,isV5,modern,batchExpressions,activeReferences,referenceEntries} from './core.js?v=1.4.0';

// Public NovelAI web-client pricing, checked 2026-12-08. This app sends n_samples=1,
// SMEA=false and cfg_rescale=0. A batch is a sequence of separate requests.
// https://novelai.net/image (cost coefficients and rounding order)
// https://docs.novelai.net/en/image/precisereference/ (5 Anlas/reference/output)
// https://docs.novelai.net/en/image/vibetransfer/ (encoding and >4 vibe fees)
export function freeGenerationBenefit(provider,account,model) {
  if(!account)return null;
  if(provider==='shared') {
    if(account.is_trial_vip===true) return isV5(model)?(typeof account.trial_v5_quota==='number'?account.trial_v5_quota>=1:null):true;
    return typeof account.is_opus==='boolean'?account.is_opus:null;
  }
  if(typeof account.tier!=='number'||typeof account.active!=='boolean')return null;
  if(account.tier<3||!account.active)return false;
  if(isV5(model))return typeof account.usage?.isNegative==='boolean'?!account.usage.isNegative:null;
  return true;
}

export function estimateAnlas(s,{account=null,pendingEncodes=null}={}) {
  const model=modelOf(s),g=s.generation,st=s.styles.find(x=>x.id===s.selectedStyle);
  const count=batchExpressions(s).length*g.copies;
  const unknown=reason=>({available:false,reason,count});
  if(!MODELS.some(([id])=>id===model)||model==='nai-diffusion-2')return unknown('이 모델은 예상 비용 계산을 지원하지 않습니다.');
  if(!st||![g.width,g.height].every(n=>Number.isInteger(n)&&n>=64&&n<=2048&&n%64===0)||g.width*g.height>3145728||!Number.isInteger(st.steps)||st.steps<1||st.steps>50||!Number.isInteger(g.copies)||g.copies<1||g.copies>100)return unknown('크기, Steps, 생성 수를 올바르게 입력해 주세요.');
  if(s.img2img.enabled&&(!s.img2img.image||!Number.isFinite(s.img2img.strength)||s.img2img.strength<0||s.img2img.strength>1))return unknown('img2img 이미지와 강도를 확인해 주세요.');
  const refs=activeReferences(s).length,vibes=s.vibe.enabled?s.vibe.items.length:0;
  if(s.reference.enabled&&!referenceEntries(s).length||s.vibe.enabled&&!vibes||refs&&s.vibe.enabled)return unknown('사용할 Reference 또는 Vibe 이미지를 확인해 주세요.');
  if(refs&&!isV5(model)&&!model.includes('4-5'))return unknown('이 모델은 Precise Reference를 지원하지 않습니다.');
  if(vibes&&isV5(model))return unknown('V5 Vibe Transfer의 비용과 지원 여부를 확인할 수 없습니다.');
  const area=g.width*g.height;
  const pricedArea=s.api.provider==='shared'?Math.max(area,65536):area;
  const base=Math.ceil(2.951823174884865e-6*pricedArea+5.753298233447344e-7*pricedArea*st.steps);
  const paidBase=Math.max(2,Math.ceil(base*(isV5(model)?1.5:1)*(s.img2img.enabled?s.img2img.strength:1)));
  if(paidBase>140)return unknown('장당 기본 비용이 140 Anlas를 초과하는 설정입니다.');
  const withinFree=area<=1048576&&st.steps<=28;
  // Current Precise Reference is an additive fee. This app sends director_reference_*
  // arrays, not the legacy characterRef flag that disabled the base waiver.
  const freePossible=withinFree;
  const benefit=freeGenerationBenefit(s.api.provider,account,model);
  const baseMin=freePossible&&benefit!==false?0:paidBase;
  const baseMax=freePossible&&benefit===true?0:paidBase;
  const reference=refs*5,vibe=modern(model)?Math.max(vibes-4,0)*2:0;
  const uniqueVibes=modern(model)&&vibes?new Set(s.vibe.items.map(v=>`${v.information}|${v.data}`)).size:0;
  const encodingMin=pendingEncodes===null?0:pendingEncodes*2;
  const encodingMax=(pendingEncodes===null?uniqueVibes:pendingEncodes)*2;
  const perImage={min:baseMin+reference+vibe,max:baseMax+reference+vibe};
  const encoding={min:count?encodingMin:0,max:count?encodingMax:0};
  return {available:true,count,paidBase,base:{min:baseMin,max:baseMax},reference,vibe,encoding,perImage,
    total:{min:perImage.min*count+encoding.min,max:perImage.max*count+encoding.max},
    benefit,freePossible,withinFree,variableAllowance:isV5(model)&&freePossible&&benefit===true};
}
