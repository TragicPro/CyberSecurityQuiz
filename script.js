// Cybersecurity Quiz v1.8.1
function quizApp(doc, store, get, clock, setTick, clearTick, random, testOnly=false) {
    const byId=id=>doc.getElementById(id);
    const storageKey="quiz-learning-v2";
    const normalizeQuestion=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,"");
    const canonicalCategory=c=>c==="SecurityPlus"||c==="Security+"?"Cybersecurity":c;
    function loadProgress(){
        const blank=()=>({questions:{},sessions:[]});
        try {
            const current=JSON.parse(store.getItem(storageKey)||"null");
            if(current&&current.questions&&Array.isArray(current.sessions))return current;
        } catch {}
        try {
            const old=JSON.parse(store.getItem("quiz-learning-v1")||"null");
            if(!old||!old.questions||!Array.isArray(old.sessions))return blank();
            const migrated=blank();
            for(const [key,value] of Object.entries(old.questions)){
                let parsed;
                try {parsed=JSON.parse(key);} catch {continue;}
                if(!Array.isArray(parsed)||parsed.length!==3||!value)continue;
                const [category,difficulty,question]=parsed;
                const cat=canonicalCategory(category);
                const k=JSON.stringify([cat,difficulty,normalizeQuestion(question)]);
                const previous=migrated.questions[k];
                const item={...value,category:cat,difficulty,attempts:Number(value.attempts)||0,correct:Number(value.correct)||0};
                if(previous){
                    item.attempts+=previous.attempts;
                    item.correct+=previous.correct;
                    // Old records do not contain timestamps. Retain a missed answer when ambiguous.
                    item.lastCorrect=previous.lastCorrect===true&&item.lastCorrect===true;
                }
                migrated.questions[k]=item;
            }
            migrated.sessions=old.sessions.map(x=>({...x,category:canonicalCategory(x.category)}));
            return migrated;
        } catch {return blank();}
    }
    const progress=loadProgress();
    let storageAvailable=true;
    const loadedBanks=new Map();
    const keyFor=(category,difficulty,q)=>JSON.stringify([canonicalCategory(category),difficulty,normalizeQuestion(q.question)]);
    const bankKey=(category,difficulty)=>JSON.stringify([category,difficulty]);
    function saveProgress(){
        try {store.setItem(storageKey,JSON.stringify(progress));}
        catch {storageAvailable=false;}
    }
    function shuffle(arr){
        const a=arr.slice();
        for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
        return a;
    }
    function selectQuestions(bank,category,difficulty,mode,count){
        const pool=mode==="revision"?bank.filter(q=>progress.questions[keyFor(category,difficulty,q)]?.lastCorrect===false):bank;
        const unique=[...new Map(pool.map(q=>[q.question.toLowerCase().replace(/[^a-z0-9]/g,""),q])).values()];
        if(mode==="revision")return shuffle(unique).slice(0,count);
        const unseen=unique.filter(q=>!progress.questions[keyFor(category,difficulty,q)]);
        const seen=unique.filter(q=>progress.questions[keyFor(category,difficulty,q)]);
        // Prioritize fresh material; when exhausted, prioritize least-practiced questions.
        const practice=q=>progress.questions[keyFor(category,difficulty,q)]?.attempts||0;
        return [...shuffle(unseen),...shuffle(seen).sort((a,b)=>practice(a)-practice(b))].slice(0,count);
    }
    function record(category,difficulty,q,correct){
        const k=keyFor(category,difficulty,q),p=progress.questions[k]||{category:canonicalCategory(category),difficulty,attempts:0,correct:0};
        p.attempts++;p.correct+=Number(correct);p.lastCorrect=correct;
        progress.questions[k]=p;saveProgress();
    }
    function stats(category,difficulty){
        const bank=difficulty?loadedBanks.get(bankKey(category,difficulty)):null;
        const list=bank?bank.map(q=>progress.questions[keyFor(category,difficulty,q)]).filter(Boolean):Object.values(progress.questions).filter(p=>p.category===category&&(!difficulty||p.difficulty===difficulty));
        return {seen:list.length,mastered:list.filter(p=>p.lastCorrect===true).length,missed:list.filter(p=>p.lastCorrect===false).length,attempts:list.reduce((n,p)=>n+p.attempts,0),correct:list.reduce((n,p)=>n+p.correct,0)};
    }
    if(testOnly)return {selectQuestions,record,stats,shuffle,progress};
    // Write migrated history under a new key, leaving the original history intact.
    saveProgress();
    const startButton=byId("start-quiz"),themeButton=byId("theme-button"),changeButton=byId("view-changelog"),changelog=byId("changelog"),container=byId("quiz-container"),result=byId("result"),progressBox=byId("learning-progress");
    let active=false,run=0,mode="timed",category="",difficulty="",questions=[],index=0,selected=null,locked=false,logs=[],started=0,timer=null,remaining=30;
    const timerBox=doc.createElement("div");timerBox.id="progress-bar-container";timerBox.style.cssText="width:100%;height:20px;background:#e0e0e0;display:none";
    const bar=doc.createElement("div");bar.id="progress-bar";bar.style.cssText="height:100%;width:100%;background:#76c7c0";timerBox.appendChild(bar);container.parentNode.insertBefore(timerBox,container);
    const controls=["category","difficulty","quiz-timer","quiz-length"].map(byId);
    function el(tag,text,cls){const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
    function stopTimer(){if(timer!==null)clearTick(timer);timer=null;}
    function setActive(value){active=value;startButton.textContent=value?"Stop Quiz":"Start Quiz";startButton.classList.toggle("stop",value);controls.forEach(x=>x.disabled=value);}
    function refreshProgress(){
        const cat=byId("category").value, diff=byId("difficulty").value,s=stats(cat,diff),bank=loadedBanks.get(bankKey(cat,diff));
        const pct=s.attempts?Math.round(s.correct/s.attempts*100):0;
        progressBox.replaceChildren(el("strong","Your progress · "+diff),el("p",`${s.seen}${bank?"/"+bank.length:""} seen · ${s.mastered} last answered correctly · ${s.missed} to revise`),el("p",`${s.attempts} answers · ${s.attempts?pct+"% accuracy":"No attempts yet"}`));
        if(bank&&bank.length){
            const meter=el("progress");meter.max=bank.length;meter.value=Math.min(bank.length,s.mastered);meter.setAttribute("aria-label","Questions last answered correctly");progressBox.append(meter);
            progressBox.append(el("small",`${Math.max(0,bank.length-s.seen)} questions not yet answered`));
        }
        const recent=progress.sessions.filter(x=>x.category===cat&&x.difficulty===diff).slice(-3).reverse();
        if(recent.length)progressBox.append(el("p","Recent sessions: "+recent.map(x=>`${x.correct}/${x.total}${x.completed?"":" (stopped)"}`).join(" · ")));
        progressBox.append(el("small",storageAvailable?"Progress stays in this browser.":"Browser storage is unavailable; progress lasts only for this page."));
    }
    async function loadBank(cat,diff,token){
        const manifest={
            "Cybersecurity":{Easy:[["Cybersecurity",3],["SecurityPlus",2]],Medium:[["Cybersecurity",3],["SecurityPlus",2]],Hard:[["Cybersecurity",2],["SecurityPlus",5]]},
            "Networking Basics":{Easy:[["Networking_Basics",2]],Medium:[["Networking_Basics",2]],Hard:[["Networking_Basics",1]]},
            "Incident Management":{Easy:[["Incident_Management",2]],Medium:[["Incident_Management",2]],Hard:[["Incident_Management",2]]}
        };
        const sources=manifest[cat]?.[diff];
        if(!sources)throw Error("Unknown question selection.");
        const paths=sources.flatMap(([prefix,parts])=>Array.from({length:parts},(_,i)=>`./questions/${prefix}_${diff}_part_${i+1}.json?v=1.8.1`));
        const chunks=await Promise.all(paths.map(async path=>{
            const response=await get(path);
            if(!response.ok)throw Error("Question download failed ("+response.status+"). Please try again.");
            const data=await response.json();
            if(!Array.isArray(data)||data.some(q=>!q||typeof q.question!=="string"||!Array.isArray(q.options)||!q.options.some(o=>String(o).trim()===String(q.answer).trim())))throw Error("Invalid question file.");
            return data;
        }));
        if(token!==run)return [];
        const distinct=new Map();
        for(const q of chunks.flat()){
            const k=normalizeQuestion(q.question),previous=distinct.get(k);
            if(!previous||(!previous.explanation&&q.explanation))distinct.set(k,q);
        }
        const bank=[...distinct.values()];
        if(cat==="Incident Management"&&bank.length!==100)throw Error("ITSM question bank is incomplete. Refresh and try again.");
        return bank;
    }
    async function startQuiz(){
        if(active){finish(false,"You stopped the quiz.");return;}
        const token=++run;
        category=byId("category").value;difficulty=byId("difficulty").value;mode=byId("quiz-timer").value;
        const count=Number(byId("quiz-length").value);
        questions=[];index=0;selected=null;locked=false;logs=[];started=clock();setActive(true);
        result.replaceChildren();container.replaceChildren(el("p","Loading questions…"));timerBox.style.display="none";
        try{
            const bank=await loadBank(category,difficulty,token);
            if(token!==run||!active)return;
            loadedBanks.set(bankKey(category,difficulty),bank);
            refreshProgress();
            questions=selectQuestions(bank,category,difficulty,mode,count);
            if(!questions.length){
                setActive(false);
                container.replaceChildren(el("p",mode==="revision"?"No missed questions at this difficulty. Try Study or Exam mode first.":"No questions available for this selection."));
                return;
            }
            started=clock();showQuestion();
        }catch(e){
            if(token!==run)return;
            setActive(false);container.replaceChildren(el("p",e.message||"Unable to load questions."));
        }
    }
    function showQuestion(){
        selected=null;locked=false;
        const q=questions[index];
        const wrapper=el("div",undefined,"question");
        wrapper.append(el("small",`${category} · ${difficulty} · Question ${index+1} of ${questions.length}`),el("p",q.question));
        const list=el("ul");list.setAttribute("role","listbox");list.setAttribute("aria-label","Answer choices");
        const submit=el("button","Submit Answer");submit.id="submit-answer";submit.disabled=true;
        shuffle(q.options).forEach(option=>{
            const li=el("li",String(option));li.tabIndex=0;li.setAttribute("role","option");li.setAttribute("aria-selected","false");
            const choose=()=>{if(locked||!active)return;selected=String(option);for(const item of list.children){item.classList.toggle("selected",item===li);item.setAttribute("aria-selected",String(item===li));}submit.disabled=false;};
            li.addEventListener("click",choose);
            li.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose();}});
            list.append(li);
        });
        submit.addEventListener("click",()=>answer(false));
        wrapper.append(list,submit);container.replaceChildren(wrapper);
        stopTimer();timerBox.style.display=mode==="timed"?"":"none";
        if(mode==="timed"){
            remaining=30;bar.style.width="100%";bar.style.backgroundColor="#76c7c0";
            timer=setTick(()=>{remaining--;bar.style.width=(remaining/30*100)+"%";bar.style.backgroundColor=remaining>15?"#76c7c0":"#ff6347";if(remaining<=0)answer(true);},1000);
        }
    }
    function answer(auto){
        if(!active||locked||(!auto&&selected===null))return;
        locked=true;stopTimer();const q=questions[index],correct=selected!==null&&selected.trim()===String(q.answer).trim();
        logs.push({question:q.question,answer:String(q.answer),userAnswer:selected??"No answer",explanation:q.explanation||"",correct});
        record(category,difficulty,q,correct);refreshProgress();
        if(mode==="timed"){advance();return;}
        const wrapper=container.querySelector(".question"),submit=byId("submit-answer");submit.disabled=true;
        wrapper.querySelectorAll("li").forEach(li=>{li.tabIndex=-1;if(li.textContent.trim()===String(q.answer).trim())li.classList.add("answer-right");else if(li.classList.contains("selected"))li.classList.add("answer-wrong");});
        const feedback=el("div",undefined,correct?"study-feedback right":"study-feedback wrong");feedback.setAttribute("role","status");
        feedback.append(el("strong",correct?"Correct!":"Not quite."),el("p","Correct answer: "+q.answer));
        if(q.explanation)feedback.append(el("p",q.explanation));
        const next=el("button",index+1===questions.length?"See Results":"Next Question");next.addEventListener("click",()=>{if(active&&locked)advance();});
        wrapper.append(feedback,next);
    }
    function advance(){index++;if(index>=questions.length)finish(true);else showQuestion();}
    function finish(completed,message=""){
        ++run;stopTimer();setActive(false);timerBox.style.display="none";container.replaceChildren();
        const correct=logs.filter(l=>l.correct).length,total=logs.length,elapsed=Math.max(0,Math.round((clock()-started)/1000)),pct=total?Math.round(correct/total*100):0;
        if(total){progress.sessions.push({category,difficulty,mode,correct,total,completed,at:clock()});progress.sessions=progress.sessions.slice(-100);saveProgress();}
        refreshProgress();
        result.replaceChildren(el("h3",completed?"Quiz complete!":"Quiz ended"),el("p",message||`${correct}/${total} correct · ${pct}%`));
        if(message)result.append(el("p",`${correct}/${total} answered correctly · ${pct}%`));
        result.append(el("p",`Total time: ${elapsed} seconds`),el("p",pct===100&&total?"Excellent! Every answer correct.":pct>=80?"Excellent work. Keep levelling up.":total?"Review the explanations and try again.":"Choose a mode and start when ready."));
        if(logs.length){
            const toggle=el("button","Show Answer Log"),log=el("div");log.id="answer-log";log.hidden=true;log.append(el("h3","Answer Log"));
            const list=el("ul");
            logs.forEach((entry,i)=>{const li=el("li");li.append(el("strong",`${i+1}. ${entry.question}`),el("p","Your answer: "+entry.userAnswer),el("p","Correct answer: "+entry.answer),el("p",entry.correct?"Correct":"Incorrect",entry.correct?"correct":"incorrect"));if(entry.explanation)li.append(el("p",entry.explanation));list.append(li);});
            log.append(list);toggle.addEventListener("click",()=>{log.hidden=!log.hidden;toggle.textContent=log.hidden?"Show Answer Log":"Hide Answer Log";});
            result.append(toggle,log);
        }
        const retry=el("button","Try Again");retry.addEventListener("click",startQuiz);result.append(retry);
        if(logs.some(x=>!x.correct)){const rev=el("button","Revise Missed Questions");rev.addEventListener("click",()=>{byId("category").value=category;byId("difficulty").value=difficulty;byId("quiz-timer").value="revision";startQuiz();});result.append(rev);}
    }
    startButton.addEventListener("click",startQuiz);
    controls.forEach(e=>e.addEventListener("change",refreshProgress));
    themeButton.addEventListener("click",()=>{const dark=doc.body.classList.toggle("dark-mode");themeButton.textContent=dark?"Light Mode":"Dark Mode";});
    changeButton.addEventListener("click",()=>{const open=changelog.style.display==="none";changelog.style.display=open?"block":"none";changeButton.textContent=open?"Hide Changelog":"View Changelog";});
    refreshProgress();
}
document.addEventListener("DOMContentLoaded",()=>quizApp(document,{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},(...args)=>fetch(...args),()=>Date.now(),(fn,ms)=>setInterval(fn,ms),id=>clearInterval(id),Math.random));
