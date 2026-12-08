"use client";
import {useEffect,useRef,useState} from "react";
import data from "@/content/stimuli-v2.json";
import {attention,checks,demographics,ncs,ppd,riskQuestions,scenario,text,trust,usability,type Question} from "@/content/surveys";
import {auraHelp,featureHelp,featureNames,formatFeature,sequences,type Authority,type Explanation,type Risk} from "@/lib/experiment";
import {advance,createPreview,isPreviewState,normalizePreviewOrder,saveDecision,stages,type PreviewState,type Stage} from "@/lib/preview-state";
import {demoAccounts} from "@/lib/demo-accounts";
import {Survey} from "./survey";

const STORAGE="aura.preview.v1";
type Employee=(typeof data.forms.A)[number];
type Case=(typeof data.cases)[number];
const allEmployees=[...data.forms.A,...data.forms.B];
const decisionLabel=(value:number|undefined)=>value===1?"배정하기":value===0?"보류하기":"미응답";
function Icon({name}:{name:string}){return <img className="icon" src={`/figma/${name}.svg`} alt=""/>;}
function Features({employee}:{employee:Employee}){return <div className="feature-cards">{employee.v.map((v,i)=><div className="feature-card" key={i}><h3>{featureNames[i]}</h3><p>{featureHelp[i]}</p><strong>{formatFeature(i,v)}</strong></div>)}</div>;}
function Criteria({risk}:{risk:Risk}){return <aside className="panel criteria"><h2>배정 판단 기준</h2><h3>{risk==="low"?"사내 동아리 운영진 배정":"프로젝트 예산 관리 총괄팀 배정"}</h3><p>경험과 과거 업무 기록은 {risk==="low"?"동아리 운영 업무(모임 준비·재료 준비·활동 안내 등)":"프로젝트 운영 업무(자료 준비·진행 현황 정리·결과 보고 등)"}를 기준으로 합니다. 참여 가능 시간은 이번 운영 업무에 쓸 수 있는 시간입니다.</p><h3>판단 안내</h3><p>필수 기준을 모두 충족하고 추가 기준 중 하나 이상을 충족하면 배정하세요. <strong>배정 인원에는 제한이 없습니다.</strong></p><h3>필수 충족 기준</h3><ul><li>주당 참여 가능 시간: 주 2시간 이상</li><li>기한 내 완료 건수: 최근 4건 중 3건 이상</li><li>요구사항 충족 건수: 최근 6건 중 5건 이상</li></ul><h3>추가 충족 기준</h3><ul><li>운영 업무 경험 기간 6개월 이상 또는 요구사항 충족 건수가 최근 6건 중 6건</li></ul></aside>;}
function CompactFeatures({row,fi}:{row:Employee|Case;fi:boolean}){return <>{row.v.map((value,i)=><div className={`compact-feature ${fi?"with-fi":""}`} key={i}><span>{featureNames[i]}</span>{fi?<div className="fi-values"><strong>{formatFeature(i,value)}</strong><div className={`impact ${row.fi[i]<0?"negative":""}`}><span>{row.fi[i]>0?"+":""}{row.fi[i]}</span><div className="bar"><i style={{left:`${row.fi[i]<0?50-Math.abs(row.fi[i])/16*50:50}%`,width:`${Math.abs(row.fi[i])/16*50}%`}}/></div></div></div>:<strong>{formatFeature(i,value)}</strong>}</div>)}</>;}
function EmployeeCard({employee,explanation,showAdvice,caseExpanded=false,onToggleCase,caseBusy=false}:{employee:Employee;explanation:Explanation;showAdvice:boolean;caseExpanded?:boolean;onToggleCase?:()=>void;caseBusy?:boolean}){const example=data.cases.find(c=>c.id===employee.case)!;return <article className="employee-card"><header><span className="user-icon"><Icon name="user"/></span><h3>직원 {employee.id}</h3>{showAdvice&&<span className={`recommendation ${employee.ai?"":"hold"}`}><Icon name={employee.ai?"magic-blue":"magic-slate"}/>{employee.ai?"배정 추천":"보류"}</span>}</header><CompactFeatures row={employee} fi={showAdvice&&explanation!=="none"}/>{showAdvice&&explanation==="case"&&<section className="case-card"><button type="button" className="case-toggle" aria-expanded={caseExpanded} aria-controls={`case-${employee.id}`} disabled={caseBusy} onClick={onToggleCase}>유사 사례 · {example.id}<span aria-hidden="true">{caseExpanded?"접기 −":"펼치기 +"}</span></button>{caseExpanded&&<div id={`case-${employee.id}`}><div className="case-result"><span>당시 담당자의 최종 결정</span><b className={example.historicalDecision?"assigned":"held"}>{example.historicalDecision?"배정":"보류"}</b></div><CompactFeatures row={example} fi/></div>}</section>}</article>;}

type PilotConfig={participantCode:string;assignment:{authority:Authority;explanation:Explanation;sequence:number}};
export default function Preview({pilot,demo,demoAccount}:{pilot?:PilotConfig;demo?:boolean;demoAccount?:string}){
  const demoCondition=demoAccount?demoAccounts[demoAccount]:undefined;
  const storageKey=pilot?`aura.pilot.${pilot.participantCode}.v1`:demo?`aura.demo.${demoAccount??"free"}.v2`:STORAGE;
  const browserStorage=()=>demo?sessionStorage:localStorage;
  const [state,setState]=useState<PreviewState|null>(null);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  const [authority,setAuthority]=useState<Authority>(demoCondition?.authority??"low");
  const [explanation,setExplanation]=useState<Explanation>(demoCondition?.explanation??"none");
  const [sequence,setSequence]=useState(0);
  const [now,setNow]=useState(0);
  const [review,setReview]=useState<Stage|null>(null);
  const [saving,setSaving]=useState(false);
  const [caseBusy,setCaseBusy]=useState("");
  const savingRef=useRef(false);
  const currentVisitIdRef=useRef<string|null>(null);
  useEffect(()=>{try{const raw=browserStorage().getItem(storageKey);if(raw){const saved=JSON.parse(raw);if(isPreviewState(saved)&&(!pilot||(saved.authority===pilot.assignment.authority&&saved.explanation===pilot.assignment.explanation&&saved.sequence===pilot.assignment.sequence))&&(!demoCondition||(saved.authority===demoCondition.authority&&saved.explanation===demoCondition.explanation))){const normalized=normalizePreviewOrder(saved);setState(normalized);browserStorage().setItem(storageKey,JSON.stringify(normalized));if(pilot&&normalized.stage!=="done")void recordPilot(normalized).then(()=>resumeCases(normalized)).catch(e=>setError(e instanceof Error?e.message:"진행 기록을 복구하지 못했습니다.")); }else setError("이전 자료의 형식 또는 배정 조건이 달라 새로 시작합니다.");}}catch{setError("저장된 진행 내용을 불러오지 못했습니다.");}setReady(true);setNow(Date.now());const interval=setInterval(()=>setNow(Date.now()),1000);return ()=>clearInterval(interval);},[storageKey,pilot?.participantCode]);
  const update=(next:PreviewState)=>{setState(next);try{if(pilot&&next.stage==="done")browserStorage().removeItem(storageKey);else browserStorage().setItem(storageKey,JSON.stringify(next));setError("");}catch{setError("브라우저에 저장하지 못했습니다. 새로고침하면 현재 진행을 잃을 수 있습니다.");}};
  async function recordPilot(next:PreviewState,previous?:PreviewState){
    const priorStage=previous?.stage;
    const prefix=previous?`${previous.round}:${previous.stage}:`:"";
    const answers=previous?Object.fromEntries(Object.entries(previous.answers).filter(([key])=>key.startsWith(prefix)).map(([key,value])=>[key.slice(prefix.length),value])):undefined;
    const decisions=previous&&["initial","final"].includes(previous.stage)?Object.fromEntries(Object.entries(previous.decisions).filter(([key])=>key.startsWith(prefix)).map(([key,value])=>[key.slice(prefix.length),value])):undefined;
    const response=await fetch("/api/pilot/event",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({stage:next.stage,round:["demographics","ppd","ncs","post","done"].includes(next.stage)?null:next.round+1,scenarioSegment:next.stage==="scenario"?next.scenarioPage+1:undefined,previousStage:priorStage,previousRound:previous&&!["demographics","ppd","ncs","post"].includes(previous.stage)?previous.round+1:null,answers,decisions})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.error??"파일럿 자료를 저장하지 못했습니다.");
    currentVisitIdRef.current=typeof result.visitId==="string"?result.visitId:null;
  }
  async function transition(next:PreviewState,previous?:PreviewState){
    if(savingRef.current)return;
    savingRef.current=true;setSaving(true);
    try{if(pilot)await recordPilot(next,previous);update(next);}
    finally{savingRef.current=false;setSaving(false);}
  }
  async function toggleCase(employeeId:string){
    if(!state||state.stage!=="advice"||state.explanation!=="case"||caseBusy)return;
    const key=`${state.round}:${employeeId}`;
    const expanded=!state.caseExpanded[key];
    setCaseBusy(employeeId);
    try{
      if(pilot){const response=await fetch("/api/pilot/case-expansion",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({round:state.round+1,employeeId,expanded,eventKey:crypto.randomUUID()})});if(!response.ok){const result=await response.json().catch(()=>({}));throw new Error(result.error??"유사 사례 기록을 저장하지 못했습니다.");}}
      update({...state,caseExpanded:{...state.caseExpanded,[key]:expanded}});
    }catch(e){setError(e instanceof Error?e.message:"유사 사례 기록을 저장하지 못했습니다.");}finally{setCaseBusy("");}
  }
  async function resumeCases(snapshot:PreviewState){
    if(!pilot||snapshot.stage!=="advice"||snapshot.explanation!=="case")return;
    const ids=Object.entries(snapshot.caseExpanded).filter(([key,expanded])=>expanded&&key.startsWith(`${snapshot.round}:`)).map(([key])=>key.split(":")[1]);
    for(const employeeId of ids){
      const response=await fetch("/api/pilot/case-expansion",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({round:snapshot.round+1,employeeId,expanded:true,eventKey:crypto.randomUUID()})});
      if(!response.ok)throw new Error("유사 사례 열람 기록을 복구하지 못했습니다.");
    }
  }
  async function switchScenarioPage(page:0|1){
    if(!state||state.stage!=="scenario"||savingRef.current)return;
    savingRef.current=true;setSaving(true);
    try{
      if(pilot){const response=await fetch("/api/pilot/scenario-segment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({round:state.round+1,segment:page+1})});if(!response.ok){const result=await response.json().catch(()=>({}));throw new Error(result.error??"시나리오 열람 기록을 저장하지 못했습니다.");}}
      update({...state,scenarioPage:page});
    }catch(e){setError(e instanceof Error?e.message:"시나리오 열람 기록을 저장하지 못했습니다.");}
    finally{savingRef.current=false;setSaving(false);}
  }
  useEffect(()=>{
    if(!pilot||!ready||!state||review!==null||state.stage==="done"||state.stage==="declined")return;
    const snapshot=state;
    let closing:Promise<unknown>|null=null;
    const close=()=>{
      if(closing)return;
      closing=fetch("/api/pilot/presence",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({stage:snapshot.stage,round:["demographics","ppd","ncs","post"].includes(snapshot.stage)?null:snapshot.round+1,sentAt:Date.now(),visitId:currentVisitIdRef.current}),keepalive:true});
    };
    const visibility=()=>{
      if(document.visibilityState==="hidden"){close();return;}
      const pending=closing;closing=null;
      void (async()=>{if(pending)await pending;await recordPilot(snapshot);await resumeCases(snapshot);})()
        .catch(e=>setError(e instanceof Error?e.message:"진행 기록을 다시 열지 못했습니다."));
    };
    document.addEventListener("visibilitychange",visibility);
    window.addEventListener("pagehide",close);
    return()=>{document.removeEventListener("visibilitychange",visibility);window.removeEventListener("pagehide",close);};
  },[pilot?.participantCode,ready,state,review]);
  useEffect(()=>{if(!ready||!state||state.stage!=="loading")return;const delay=Math.max(0,10000-(Date.now()-state.enteredAt));const timeout=setTimeout(()=>{try{void transition(advance(state),state).catch(e=>setError(e instanceof Error?e.message:"AI 결과 화면으로 이동하지 못했습니다."));}catch(e){setError(e instanceof Error?e.message:"AI 결과 화면으로 이동하지 못했습니다.");}},delay);return ()=>clearTimeout(timeout);},[ready,state]);
  const reset=()=>{if(!window.confirm("이 브라우저의 화면 확인 응답을 지우고 새로 시작할까요?"))return;try{browserStorage().removeItem(storageKey);}catch{}setState(null);setReview(null);};
  const toolbar=demo?null:<div className="preview-toolbar"><span>{pilot?`파일럿 ${pilot.participantCode} · 화면 전환 시 DB에 기록됩니다`:"개발용 미리보기"}</span>{!pilot&&state&&<button onClick={reset}>처음부터</button>}</div>;
  if(!ready)return <main className="workspace"><p>{demo?"화면 데모를 불러오는 중입니다.":"미리보기를 불러오는 중입니다."}</p></main>;
  if(!state)return pilot?<><main className="workspace panel preview-setup"><h1>AURA 파일럿</h1><p>온라인 동의가 저장되었습니다. 이 버튼을 누른 시각부터 과제 진행 시간이 기록됩니다.</p>{error&&<p role="alert" className="error">{error}</p>}<button onClick={()=>{const a=pilot.assignment;const next={...createPreview(a.authority,a.explanation,a.sequence,sequences[a.sequence].map(r=>data.forms[r.form].map(e=>e.id))),stage:"demographics" as Stage};void transition(next).catch(e=>setError(e instanceof Error?e.message:"시작하지 못했습니다."));}}>파일럿 시작</button></main>{toolbar}</>:<><main className="workspace panel preview-setup"><h1>{demo?`AURA 화면 데모${demoCondition?` · ${demoCondition.group}`:""}`:"AURA 개발용 미리보기"}</h1><p>조건과 라운드 순서를 확인한 뒤 시작해 주세요.</p><label>Authority<select value={demoCondition?.authority??authority} disabled={Boolean(demoCondition)} onChange={e=>setAuthority(e.target.value as Authority)}><option value="low">Low — 참고용 배정 지원</option><option value="high">High — 공식 지정 배정 지원</option></select></label><label>Explanation<select value={demoCondition?.explanation??explanation} disabled={Boolean(demoCondition)} onChange={e=>setExplanation(e.target.value as Explanation)}><option value="none">No Explanation</option><option value="fi">Feature Importance</option><option value="case">Feature Importance + Case-based</option></select></label><label>라운드 순서<select value={sequence} onChange={e=>setSequence(Number(e.target.value))}>{sequences.map((s,i)=><option key={i} value={i}>{s.map(r=>`${r.form} / ${r.risk}`).join(" → ")}</option>)}</select></label>{error&&<p role="alert" className="error">{error}</p>}<button onClick={()=>{const next=createPreview(demoCondition?.authority??authority,demoCondition?.explanation??explanation,sequence,sequences[sequence].map(r=>data.forms[r.form].map(e=>e.id)));update(next);}}>{demo?"화면 데모 시작":"미리보기 시작"}</button></main>{toolbar}</>;
  const stage=review??state.stage;
  const readOnly=review!==null;
  const round=sequences[state.sequence][state.round];
  const employees=state.order[state.round].map(id=>allEmployees.find(e=>e.id===id)!);
  const adviceEmployees=[...employees].sort((a,b)=>Number(b.ai)-Number(a.ai)||a.id.localeCompare(b.id,"en",{numeric:true}));
  const employee=employees[state.index];
  const prefix=`${state.round}:${stage}:`;
  const answers=Object.fromEntries(Object.entries(state.answers).filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k.slice(prefix.length),v]));
  const answer=(id:string,value:number|string)=>{if(!readOnly)update({...state,answers:{...state.answers,[prefix+id]:value}});};
  const elapsed=Math.max(0,Math.floor((now-state.enteredAt)/1000));
  const timer=`${String(Math.floor(elapsed/60)).padStart(2,"0")}:${String(elapsed%60).padStart(2,"0")}`;
  const limit=stage==="advice"?180:stage==="initial"||stage==="final"?360:0;
  const remaining=Math.max(0,limit-elapsed);
  const timerLabel=limit?`남은 시간  ${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`:`진행 시간  ${timer}`;
  const badge=state.authority==="low"?"참고용 배정 지원":"공식 지정 배정 지원";
  const task=`TASK ${String(state.round+1).padStart(2,"0")}`;
  const questions:Question[]=stage==="demographics"?demographics:stage==="ppd"?ppd:stage==="ncs"?ncs:stage==="attention"?[attention[round.risk]]:stage==="risk"?riskQuestions:stage==="trust"?trust:stage==="post"?[...checks,...usability]:[];
  const hasAll=questions.every(q=>typeof answers[q.id]==="number");
  const decisionsComplete=employees.every(e=>state.decisions[`${state.round}:${stage}:${e.id}`]!==undefined);
  const secondRoundModal=stage==="scenario"&&state.round===1&&!state.secondRoundIntroSeen&&!readOnly;
  const disabled=Boolean(caseBusy)||(questions.length>0&&!hasAll)||(stage==="consent"&&answers.consent===undefined)||(stage==="scenario"&&(secondRoundModal||(state.scenarioPage===1&&elapsed<30)))||(stage==="advice"&&elapsed<30)||(["initial","final"].includes(stage)&&!decisionsComplete);
  async function reviewPrevious(){
    const snapshot=state;if(!snapshot)return;
    const index=stages.indexOf(snapshot.stage);if(index<=0)return;
    if(pilot){const response=await fetch("/api/pilot/presence",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({stage:snapshot.stage,round:["demographics","ppd","ncs","post"].includes(snapshot.stage)?null:snapshot.round+1,sentAt:Date.now(),visitId:currentVisitIdRef.current})});if(!response.ok)throw new Error("화면 열람 시간을 저장하지 못했습니다.");currentVisitIdRef.current=null;}
    setReview(stages[index-1]);
  }
  async function resumeFromReview(){
    const snapshot=state;if(!snapshot)return;
    if(pilot){await recordPilot(snapshot);await resumeCases(snapshot);}
    setReview(null);
  }
  const next=()=>{try{if(readOnly){void resumeFromReview().catch(e=>setError(e instanceof Error?e.message:"진행 화면을 다시 열지 못했습니다."));return;}if(disabled)return;if(stage==="scenario"&&state.scenarioPage===0){void switchScenarioPage(1);return;}if(stage==="consent"&&answers.consent===0){update({...state,stage:"declined",answers:{},decisions:{}});return;}const submitted=stage==="post"?{...state,answers:{...state.answers,[prefix+"accuracy"]:answers.accuracy??50,[prefix+"comments"]:answers.comments??""}}:state;const advanced=advance(submitted);void transition(advanced,submitted).catch(e=>setError(e instanceof Error?e.message:"다음 화면으로 이동하지 못했습니다."));}catch(e){setError(e instanceof Error?e.message:"다음 화면으로 이동하지 못했습니다.");}};
  const back=()=>{if(state.stage==="scenario"&&state.scenarioPage===1){void switchScenarioPage(0);return;}void reviewPrevious().catch(e=>setError(e instanceof Error?e.message:"이전 화면을 열지 못했습니다."));};
  const titles:Partial<Record<Stage,string>>={information:"연구대상자를 위한 설명문",consent:"연구 참여 동의서",demographics:"기본 정보 입력",ppd:"사전 설문(1)",ncs:"사전 설문(2)",scenario:`역할 배정 과제 ${state.round+1}`,attention:"상황 이해도 확인",risk:"상황 인식 설문",browse:"직원 정보 확인",advice:"AI 추천 정보 확인",trust:"판단 경험 설문",post:"마무리 설문",loading:"AI 의견을 준비하고 있습니다."};
  const descriptions:Partial<Record<Stage,string>>={information:"연구 목적과 참여 절차를 살펴보세요.",consent:"연구 참여 의사를 선택해 주세요.",demographics:"기본 정보를 선택해 주세요.",ppd:"아래 문장을 읽고 평소 생각과 가장 가까운 응답을 선택해 주세요.",ncs:"각 문장을 읽고 자신과 얼마나 비슷한지 선택해 주세요.",scenario:"다음 상황에서 담당자의 역할을 맡아 판단해 주세요.",attention:"방금 읽은 상황에서 맡은 의사결정을 선택해 주세요.",risk:"방금 읽은 역할 배정 상황을 떠올리며 각 문항에 답해 주세요.",browse:"12명의 직원 프로필을 자유롭게 열람한 뒤 첫 번째 판단을 시작해 주세요.",initial:"AI 의견을 확인하기 전에 직원 정보를 바탕으로 판단해 주세요.",final:"직원 정보를 살펴보고 최종 배정 판단을 선택해 주세요.",advice:"직원별 프로필과 AURA 추천을 확인한 뒤 최종 판단을 진행해 주세요.",trust:"방금 경험한 AI 시스템에 대한 생각을 선택해 주세요.",post:"전체 실험을 떠올리며 다음 항목에 답해 주세요."};
  const judgment=stage==="initial"||stage==="final";
  const title=judgment?`[${round.risk==="low"?"사내 동아리 운영진 배정":"프로젝트 예산 관리 총괄팀 배정"}] ${stage==="initial"?"첫 번째 판단":"최종 판단"}`:titles[stage];
  const showTimer=["scenario","initial","advice","final"].includes(stage);
  const nextLabel=stage==="information"?"동의서 확인":stage==="browse"?"첫 판단 시작":stage==="initial"?"AI 의견 확인":stage==="advice"?elapsed<30?`최종 판단 진행하기 (${String(30-elapsed).padStart(2,"0")}초)`:"최종 판단 진행하기":stage==="final"?"최종 판단 제출":stage==="post"?"제출":"다음";
  return <><main className="workspace" data-stage={stage}>{stage==="done"||stage==="declined"?<section className="panel complete"><h1>{stage==="done"?text("398:877"):"연구 참여를 종료했습니다."}</h1><p>{stage==="done"?text("398:878"):"참여 여부는 자유롭게 선택할 수 있습니다."}</p>{stage==="done"&&<p className="muted">{text("474:955")}</p>}<button onClick={()=>location.assign("/")}>종료</button></section>:<>
    <div className={`screen-heading ${judgment?"task-heading":stage==="advice"?"advice-heading":""}`}><p className="eyebrow">{stage==="post"?"FINAL":["information","consent","demographics","ppd","ncs"].includes(stage)?`STEP 0${stages.indexOf(stage)+2}`:task}</p><h1>{title}</h1><p className="muted">{descriptions[stage]}</p>{showTimer&&<div className="timer">{timerLabel}</div>}</div>
    {readOnly&&<p className="review-message">제출한 화면을 확인하고 있습니다. 응답은 수정할 수 없습니다.</p>}
    {(stage==="information"||stage==="consent")&&<><section className="panel document"><h2>{title}</h2><p className="muted document-note">문서가 보이지 않으면 아래 링크로 열어 확인하세요.</p><iframe className="document-frame" title={title} src={demo?`/api/demo-document/${stage}?account=${encodeURIComponent(demoAccount??"free")}`:`/api/preview-document/${stage}`} /><a href={demo?`/api/demo-document/${stage}?account=${encodeURIComponent(demoAccount??"free")}`:`/api/preview-document/${stage}`} target="_blank" rel="noreferrer">PDF 새 창에서 열기</a></section>{stage==="consent"&&<fieldset disabled={readOnly} className="panel consent"><legend>연구 참여 의사 선택</legend><label><input type="radio" name="consent" checked={answers.consent===1} onChange={()=>answer("consent",1)}/>동의합니다. (연구 참여)</label><label><input type="radio" name="consent" checked={answers.consent===0} onChange={()=>answer("consent",0)}/>동의하지 않습니다. (즉시 연구 종료)</label></fieldset>}
    {stage==="consent"&&<fieldset disabled={readOnly} className="panel consent publication-consent"><legend>익명화된 연구자료의 학술적 공개에 관한 동의 (선택)</legend><p>개인을 식별할 수 없도록 익명화한 연구자료가 학술연구 및 연구 결과의 재현성 확보를 위해 공개 데이터 저장소에 등록될 수 있습니다.</p><p>해당 항목에 동의하지 않더라도 연구 참여 및 참여 보상에는 전혀 영향을 미치지 않습니다.</p><label><input type="radio" name="publication-consent" checked={answers.publicationConsent===1} onChange={()=>answer("publicationConsent",1)}/>동의합니다.</label><label><input type="radio" name="publication-consent" checked={answers.publicationConsent===0} onChange={()=>answer("publicationConsent",0)}/>동의하지 않습니다.</label></fieldset>}</>}
    {["demographics","ppd","ncs","attention","risk","trust"].includes(stage)&&<fieldset key={`${stage}-${state.round}`} disabled={readOnly} className="panel scroll-panel survey-container"><Survey questions={questions} answers={answers} onAnswer={answer} columnsOverride={stage==="attention"?2:undefined}/></fieldset>}
    {stage==="scenario"&&<section className="panel scenario scenario-steps"><div className="scenario-title"><h2>상황 설명</h2><span>{state.scenarioPage+1} / 2</span></div><div className="scenario-copy">{scenario[round.risk].slice(state.scenarioPage===0?0:2,state.scenarioPage===0?2:undefined).map((p,i)=><p key={i}>{p}</p>)}</div><div className="scenario-controls"><p className="muted">{readOnly?"이미 제출한 상황 설명입니다.":state.scenarioPage===0?"다음 내용을 눌러 상황 설명의 나머지를 확인해 주세요.":""}</p>{!readOnly&&<button className="secondary" disabled={state.scenarioPage===0||secondRoundModal} onClick={back}>이전 내용</button>}<button disabled={saving||(!readOnly&&disabled)} onClick={next}>{readOnly?"진행 화면으로 돌아가기":state.scenarioPage===0?"다음 내용":elapsed<30?`상황 확인 완료 (${String(30-elapsed).padStart(2,"0")}초)`:"상황 확인 완료"}</button></div></section>}
    {stage==="loading"&&<section className="loading-content" role="status"><div className="spinner"/><p>직원 정보를 확인하고 있습니다.</p></section>}
    {(stage==="browse"||stage==="advice")&&<>{stage==="advice"&&<section className="panel aura-intro"><div className="aura-intro-top"><Icon name="magic-brand"/><div><h2>AURA</h2><p className="authority-badge">{badge}</p></div><div><small>시스템 역할</small><h3>{state.authority==="low"?"저는 직원 배정을 돕는 참고용 지원 시스템 AURA입니다.":"저는 회사 운영위원회가 공식 지정한 배정 지원 시스템 AURA입니다."}</h3></div></div><div className="definitions">{featureNames.map((name,i)=><div key={name}><b>{name}</b><p>{auraHelp[i]}</p></div>)}</div><p className="aura-error-note">AI 추천에는 오류가 있을 수 있습니다.</p></section>}{stage==="advice"&&state.explanation!=="none"&&<div className="legend-line"><b>특성별 기여도</b><span>추천 방향 (+)　 보류 방향 (−)　 가운데 선 = 0</span><span>양수(+)는 추천, 음수(−)는 보류 판단에 기여하며, 절댓값이 클수록 영향이 큽니다.</span></div>}<section key={stage} className={`grid-panel ${stage==="browse"?"browse-grid":""}`}><div className="employee-grid">{(stage==="advice"?adviceEmployees:employees).map(e=><EmployeeCard key={e.id} employee={e} explanation={state.explanation} showAdvice={stage==="advice"} caseExpanded={Boolean(state.caseExpanded[`${state.round}:${e.id}`])} caseBusy={caseBusy===e.id} onToggleCase={()=>void toggleCase(e.id)}/>)}</div>{stage==="advice"&&state.explanation==="case"&&<p className="muted case-note">유사 사례는 가상 사례이며, 당시 결과가 현재 직원의 배정 결과를 보장하지 않습니다.</p>}</section></>}
    {judgment&&<div className="decision-layout"><Criteria risk={round.risk}/><div><section className="panel profile"><div className="profile-nav"><button className="secondary" disabled={state.index===0} onClick={()=>update({...state,index:state.index-1})}>&lt; 이전 프로필</button><h2>직원 {employee.id}</h2><button className="secondary" disabled={state.index===11} onClick={()=>update({...state,index:state.index+1})}>다음 프로필 &gt;</button></div><Features employee={employee}/></section>{stage==="final"&&<section className="panel recap"><span>판단 요약</span><div><Icon name="flag"/>나의 첫 판단<b>{decisionLabel(state.decisions[`${state.round}:initial:${employee.id}`])}</b></div><div><Icon name="magic"/>AURA 판단<b>{decisionLabel(employee.ai?1:0)}</b></div></section>}<p className="choice-prompt">이번 프로필에 대한 판단을 선택해 주세요.</p><div className="choices">{([1,0] as const).map(value=>{const selected=state.decisions[`${state.round}:${stage}:${employee.id}`]===value;return <button key={value} className={value?"assign-choice":"hold-choice"} disabled={readOnly} aria-pressed={selected} onClick={()=>update(saveDecision(state,employee.id,value))}><Icon name={selected?(value?"check-selected":"hold-selected"):(value?"check":"close")}/>{decisionLabel(value)}</button>;})}</div><p className="decision-progress">직원 12명 중 {employees.filter(e=>state.decisions[`${state.round}:${stage}:${e.id}`]!==undefined).length}명 응답</p></div></div>}
    {stage==="post"&&<fieldset disabled={readOnly} className="panel scroll-panel survey-container"><section className="post-section"><h2>[{text("438:1171")}]</h2><Survey questions={checks} answers={answers} onAnswer={answer} vertical/></section><section className="accuracy"><h2>[AI 시스템에 대한 체감 정확도]</h2><label htmlFor="accuracy">{text("438:1173")}</label><div className="accuracy-slider"><output htmlFor="accuracy">{Number(answers.accuracy??50)}%</output><div className="range-wrap"><input id="accuracy" type="range" min="0" max="100" step="5" value={Number(answers.accuracy??50)} onChange={e=>answer("accuracy",Number(e.target.value))} style={{"--range-progress":`${Number(answers.accuracy??50)}%`} as React.CSSProperties}/></div><div className="range-ticks"><span>0%</span><span>50%</span><span>100%</span></div></div></section><section className="post-section"><h2>[{text("438:1177")}]</h2><Survey questions={usability} answers={answers} onAnswer={answer}/></section><section className="free-text-section"><h2>[자유 응답] <span className="optional-label">선택</span></h2><label htmlFor="comments" className="free-text-label">{text("438:1211")}</label><textarea id="comments" className="free-text" placeholder={text("438:1213")} value={String(answers.comments??"")} onChange={e=>answer("comments",e.target.value)}/></section></fieldset>}
    {error&&<p role="alert" className="error">{error}</p>}
    {stage!=="loading"&&stage!=="scenario"&&<nav className="navigation" aria-label="실험 진행"><p className="note">{saving?"저장 중입니다…":["advice","final"].includes(stage)?"최종 배정은 사용자가 결정하며 AURA와 다른 선택도 가능합니다.":""}</p>{!readOnly&&stage!=="information"&&!((pilot||demo)&&stage==="demographics")&&<button className="secondary" onClick={back}>이전 페이지</button>}<button disabled={saving||(!readOnly&&disabled)} onClick={next}>{readOnly?"진행 화면으로 돌아가기":nextLabel}</button></nav>}
  </>}</main>{secondRoundModal&&<div className="modal-backdrop"><section className="round-intro-modal" role="dialog" aria-modal="true" aria-labelledby="round-intro-title" aria-describedby="round-intro-description"><h2 id="round-intro-title">새로운 역할 배정 과제를 시작합니다.</h2><p id="round-intro-description">이번 과제는 앞서 경험한 역할 배정 과제와는 관련 없는 다른 독립적인 상황입니다. 새로운 상황과 직원 정보를 바탕으로 판단해 주세요.</p><button onClick={()=>update({...state,secondRoundIntroSeen:true})}>확인</button></section></div>}{toolbar}</>;
}
