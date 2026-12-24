/* Evidence-driven result cards. Delegates original commands and all guards. */
(function(global){
  'use strict';
  const M=global.BVCpmReviewModel,$=id=>document.getElementById(id);
  const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};
  const txt=(zh,ja)=>document.documentElement.lang.startsWith('zh')?zh:ja;
  let active=null,last=null,quizId='',quizSource='';
  const context=()=>['base_url','org_id','site_id','token'].map(key=>global.BVPilot.config(key));
  const same=captured=>JSON.stringify(captured)===JSON.stringify(context());
  const rows=()=>typeof cpmVodData!=='undefined'?cpmVodData:[];
  const messages={
    running:['執行中：尚未確認 API 回應與重新查詢。','実行中：API 回応と再取得の一致は未確認です。'],
    empty:['本次沒有可更新的目標。','今回更新できる対象がありません。'],
    confirmed:['API 成功且重新查詢一致；請再載入清單確認。','API 成功と再取得の一致を確認しました。再読み込みで確認してください。'],
    uncertain:['有失敗或未確認項目，不能顯示全部成功。','失敗または未確認の項目があるため、全件成功とは表示できません。'],
    readFailed:['API 回應後重新查詢失敗：','API 回応後の再取得に失敗：'],
    stopped:['本次操作未完成／已取消：','今回の操作は未完了／キャンセル：']
  };
  function show(record){
    last=record;const box=$('cpm-vod-operation-result');if(!box)return;
    box.hidden=false;box.replaceChildren(node('strong',txt(...messages[record.kind])+(record.reason||'')));
    box.dataset.status=record.details?.length&&record.details.every(d=>d.status==='confirmed')?'confirmed':record.error?'error':'';
    if(record.details){
      const counts={confirmed:0,failed:0,unconfirmed:0};record.details.forEach(d=>counts[d.status]++);
      const summary=node('div','','cpm-review-summary');
      for(const value of [txt(`API 成功 ${record.apiSuccess??record.acknowledged.length}`,`API 成功 ${record.apiSuccess??record.acknowledged.length}`),txt(`API 失敗 ${record.apiFailed??record.failed.length}`,`API 失敗 ${record.apiFailed??record.failed.length}`),txt(`重新查詢已確認 ${counts.confirmed}`,`再取得で確認済み ${counts.confirmed}`),txt(`未確認 ${counts.unconfirmed}`,`未確認 ${counts.unconfirmed}`),txt(`略過未變更 ${record.skipped||0}`,`変更なしでスキップ ${record.skipped||0}`)])summary.append(node('span',value));
      box.append(summary);
      const list=node('ul');for(const d of record.details.slice(0,100))list.append(node('li',`${d.id} · ${d.status==='confirmed'?txt('API 與重新查詢一致','API と再取得が一致'):d.status==='failed'?txt('API 失敗','API 失敗'):txt('未確認，不代表成功','未確認、成功を意味しません')}`));
      if(record.details.length>100)list.append(node('li',txt(`僅列出前 100 筆，共 ${record.details.length} 筆；請查閱日誌。`,`先頭100件を表示（全${record.details.length}件）。ログを確認してください。`)));box.append(list);
      if(record.csvPartial)box.append(node('p',txt('CSV 原生回報只能核對整批成功／失敗數，無法可靠對應部分成功的 ID；各筆仍列未確認。','CSV の元のログではバッチ件数のみ確認できます。部分成功の ID は確実に特定できないため未確認と表示します。')));
    }
    box.append(node('p',txt('請重新載入清單核對。未確認／查詢失敗時，不要只因 Request 已送出就重複執行。','再読み込みで確認してください。未確認／再取得失敗時は、Request 送信済みという理由だけで再実行しないでください。')));
  }
  function targetsFor(name,args){
    if(name==='batchUpdateCpmTitlesFromTable')return rows().filter(r=>r.vod_name&&r.vod_name.trim()!==String(r.title||'').trim()).map(r=>({id:r.content_id,title:r.vod_name}));
    if(name==='cpmVodUpdateTitle')return[{id:args[0],title:args[1]}];
    if(name==='cpmVodSetVisibility')return[{id:args[0],visibility:args[1]}];
    // Match the native selection exactly, including checked rows outside the current filter.
    if(name==='cpmVodBatchPublish')return[...document.querySelectorAll('.cpm-vod-cb:checked')].map(c=>({id:c.value,visibility:args[0]}));
    return[];
  }
  async function csvTargets(event){
    const file=event?.target?.files?.[0];if(!file)return[];
    const input=global.parseCsvText(await file.text()).filter(row=>row.some(c=>String(c).trim()));
    if(!input.length)return[];const header=input[0].map(c=>String(c).trim().toLowerCase()),id=header.indexOf('content_id'),title=header.findIndex(c=>c==='cpm_title'||c==='title');
    if(id<0||title<0)return[];
    return input.slice(1).map(row=>({id:String(row[id]||'').trim(),title:String(row[title]||'').trim()})).filter(row=>row.id&&row.title).map(row=>({...row,skipped:rows().some(c=>c.content_id===row.id&&String(c.title||'').trim()===row.title)}));
  }
  async function readContents(captured){
    const site=captured[2],records=[],seen=new Set();
    for(let page=1;page<=10000;page++){
      if(!same(captured))throw new Error(txt('連線已變更，停止舊結果查詢。','接続が変更されたため古い結果の再取得を停止しました。'));
      const data=await global.cpmReq('GET',`/bv/cpm/v1alpha1/sites/${encodeURIComponent(site)}/contents?current_page=${page}&items_per_page=100&filter.content_types=CONTENT_TYPE_VOD`);
      if(!same(captured))throw new Error(txt('連線已變更，丟棄舊結果。','接続変更後の古い結果を破棄しました。'));
      if(!Array.isArray(data?.contents))throw new Error(txt('重新查詢沒有可驗證的 Contents 清單。','検証できる Contents リストがありません。'));
      for(const content of data.contents){if(!content.content_id||seen.has(content.content_id))throw new Error(txt('重新查詢出現缺失／重複 ID，不能確認完整結果。','ID の欠落／重複により完全な結果を確認できません。'));seen.add(content.content_id);records.push(content);}
      if(data.contents.length<100)return records;
    }
    throw new Error(txt('重新查詢超過上限。','再取得の上限を超えました。'));
  }
  function quizCard(){
    const box=$('cpm-quiz-id-result');box.hidden=!quizId;if(!quizId)return;
    box.replaceChildren(node('strong',quizSource==='created'?txt('API 已回傳新 Quiz ID','新規 API が返した Quiz ID'):txt('本批指定的既有 Quiz ID（非新建回應）','今回指定した既存 Quiz ID（新規 API 回応ではありません）')));
    box.append(node('code',quizId,'cpm-review-quiz-id'),node('p',txt('保留此 ID 才能追加到同一份 Quiz；題目是否成功仍需看日誌與人工確認。','同じ Quiz に追加するには、この ID を保存してください。問題生成の結果はログと人工確認が必要です。')));
    const button=node('button',txt('使用此 ID 追加','この ID で追加'),'btn btn-secondary');button.type='button';button.id='cpm-quiz-use-id';
    button.addEventListener('click',()=>{if($('local-operation-status').textContent||active)return;$('quiz-existing-id').value=quizId;$('local-quiz-existing').open=true;$('quiz-existing-id').focus();});box.append(button);
  }
  function install(){
    const req=global.cpmReq,update=global.updateOneCpmVodTitle,toast=global.toast,makeLog=global.makeLog;
    global.cpmReq=async function(method,path,body){
      const run=active;
      try{
        const value=await req.apply(this,arguments);
        if(run&&active===run&&same(run.captured)){
          if(method==='PUT'&&/\/contents\/setting$/.test(path)&&body?.content?.content_id&&value&&typeof value==='object'&&!('_raw'in value))run.acknowledged.add(body.content.content_id);
          if(method==='POST'&&/\/forms$/.test(path)&&run.name==='runQuizBatch'){
            const id=(value?.form||value)?.id;
            if(typeof id==='string'&&id.trim()){quizId=id;quizSource='created';quizCard();}
          }
        }
        return value;
      }catch(error){if(run&&active===run&&same(run.captured)&&method==='PUT'&&body?.content?.content_id)run.failed.add(body.content.content_id);throw error;}
    };
    global.updateOneCpmVodTitle=async function(site,id){
      const run=active;
      try{const value=await update.apply(this,arguments);if(run&&active===run&&same(run.captured)&&value?.ok===true){run.acknowledged.add(id);run.failed.delete(id);}return value;}
      catch(error){if(run&&active===run&&same(run.captured))run.failed.add(id);throw error;}
    };
    // The CSV writer uses locked fetch directly. Read its native post-response summary;
    // do not replace fetch or infer per-ID success from optimistic in-memory rows.
    global.makeLog=function(...args){
      const write=makeLog.apply(this,args),run=active;
      return function(message,...rest){
        if(run&&active===run&&same(run.captured)&&run.name==='importCpmTitleCsv'&&args[0]==='cpm-vod-log'){
          const summary=String(message).match(/^🏁 完了：成功(\d+)件 \/ スキップ(\d+)件 \/ 失敗(\d+)件$/);
          if(summary)run.csvCounts={ok:Number(summary[1]),skipped:Number(summary[2]),fail:Number(summary[3])};
        }
        return write.call(this,message,...rest);
      };
    };
    global.toast=function(message,type){if(active&&type==='success'&&/^(?:✅ 更新|✅ (?:公開|非公開)|完了：|title (?:更新|上書き)完了|Quiz生成完了)/.test(String(message)))return;return toast.apply(this,arguments);};
    for(const name of ['batchUpdateCpmTitlesFromTable','cpmVodUpdateTitle','cpmVodSetVisibility','cpmVodBatchPublish','importCpmTitleCsv','runQuizBatch']){
      const native=global[name];
      global[name]=async function(...args){
        if(active){global.toast(txt('前一個操作尚未完成，請稍候。','前の操作が完了するまでお待ちください。'),'info');return false;}
        const run={name,captured:context(),targets:targetsFor(name,args),acknowledged:new Set(),failed:new Set(),skipped:0};active=run;
        if(name==='runQuizBatch'){quizId='';quizSource='';const existing=$('quiz-existing-id').value.trim();if(existing){quizId=existing;quizSource='specified';}quizCard();}
        else show({kind:'running'});
        try{
          if(name==='importCpmTitleCsv'){const all=await csvTargets(args[0]);run.targets=all.filter(c=>!c.skipped);run.skipped=all.length-run.targets.length;}
          if(!same(run.captured)||active!==run)return false;
          const value=await native.apply(this,args);
          if(!same(run.captured)||active!==run)return value;
          if(name==='runQuizBatch')return value;
          if(run.csvCounts&&run.csvCounts.fail===0&&run.csvCounts.ok===run.targets.length&&run.csvCounts.skipped===run.skipped)run.targets.forEach(c=>run.acknowledged.add(c.id));
          const acknowledged=[...run.acknowledged],failed=[...run.failed];
          if(!run.targets.length){show({kind:'empty',skipped:run.skipped});return value;}
          const evidence={acknowledged,failed,skipped:run.skipped,apiSuccess:run.csvCounts?.ok,apiFailed:run.csvCounts?.fail,csvPartial:!!run.csvCounts&&run.csvCounts.fail>0};
          let records=[];
          try{if(acknowledged.length||run.csvCounts)records=await readContents(run.captured);}
          catch(error){if(same(run.captured)&&active===run)show({kind:'readFailed',reason:error.message,details:M.verifiedTargets(run.targets,[],acknowledged,failed),...evidence,error:true});return value;}
          if(!same(run.captured)||active!==run)return value;
          const details=M.verifiedTargets(run.targets,records,acknowledged,failed),confirmed=details.every(d=>d.status==='confirmed');
          show({kind:confirmed?'confirmed':'uncertain',details,...evidence,error:!confirmed});return value;
        }catch(error){if(same(run.captured)&&active===run){if(name!=='runQuizBatch')show({kind:'stopped',reason:error.message,error:true});global.toast(error.message,'error');}return false;}
        finally{if(active===run)active=null;}
      };
    }
  }
  function boot(){
    const box=node('section','','cpm-review-result');box.id='cpm-vod-operation-result';box.hidden=true;box.setAttribute('role','status');$('cpm-tab-cpmvod').querySelector('.btn-row').after(box);
    const quiz=node('section','','cpm-review-panel');quiz.id='cpm-quiz-id-result';quiz.hidden=true;quiz.setAttribute('role','status');$('quiz-log-card').before(quiz);install();
    global.addEventListener('bv:context',()=>{active=null;last=null;quizId='';quizSource='';quizCard();box.hidden=true;});
    new MutationObserver(()=>{if(last)show(last);quizCard();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
  Object.defineProperty(global,'BVCpmOperationResults',{value:Object.freeze({last:()=>last,busy:()=>!!active})});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);
