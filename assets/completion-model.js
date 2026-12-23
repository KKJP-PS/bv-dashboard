/* Conservative completion decisions. Unknown or failed reads never become missing work. */
(function(global,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else global.BVCompletionModel=api;})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const normalize=value=>String(value||'').replace(/_/g,'-').toLowerCase();
  const language=value=>({ja:'ja-jp',en:'en-us',ko:'ko-kr'}[normalize(value)]||normalize(value));
  function tracks(response){
    if(!response||!Array.isArray(response.subtitles))throw Error('Unknown subtitle response');
    if(response.subtitles.some(track=>!track||typeof track!=='object'||typeof track.id!=='string'||!track.id))throw Error('Unknown subtitle record');
    return response.subtitles;
  }
  function succeeded(track){return track.status==='SUBTITLE_STATUS_SUCCEED';}
  function job(object,content){
    if(!object||typeof object!=='object'||Array.isArray(object))return 'unknown';
    const generation=object.generate_job;
    if(generation!=null&&(typeof generation!=='object'||Array.isArray(generation)))return 'unknown';
    if([generation?.status,object.status].some(value=>value!=null&&typeof value!=='string'))return 'unknown';
    if(content)return 'done';
    const status=String(object.generate_job?.status||object.status||'').toUpperCase();
    if(/READY|SUCCEED|COMPLETED/.test(status))return 'done';
    if(/PROCESS|PENDING|QUEUE|RUNNING|WAITING|CREATING/.test(status))return 'pending';
    if(!status||/NOT_STARTED|UNSPECIFIED|FAIL|ERROR|CANCEL/.test(status))return 'missing';
    return 'unknown';
  }
  function summary(response){
    if(!response||!Object.prototype.hasOwnProperty.call(response,'summary'))return 'unknown';
    const value=response.summary;if(value===null)return 'missing';
    return job(value,!!(value?.literal_content||value?.structural_content));
  }
  function tag(response){
    if(!response||typeof response!=='object')return 'unknown';
    const explicit=Object.prototype.hasOwnProperty.call(response,'auto_tagging');
    if(explicit&&response.auto_tagging===null)return 'missing';
    const value=explicit?response.auto_tagging:response;
    if(!explicit&&!['status','aggregated_tags','clips'].some(key=>Object.hasOwn(value,key)))return 'unknown';
    if(value&&['aggregated_tags','clips'].some(key=>Object.hasOwn(value,key)&&value[key]!=null&&!Array.isArray(value[key])))return 'unknown';
    return job(value,!!(value?.aggregated_tags?.length||value?.clips?.length));
  }
  function translation(record,source,target){
    if(!record||!Array.isArray(record.subs)||language(source)===language(target))return null;
    // Any existing target track (including queued/failed) is left untouched.
    if(record.subs.some(track=>language(track.lang_code)===language(target)))return null;
    return record.subs.find(track=>succeeded(track)&&language(track.lang_code)===language(source))||null;
  }
  function plan(records,source,target){
    const subtitles=records.filter(record=>Array.isArray(record.subs)&&record.subs.length===0);
    const summaries=records.flatMap(record=>(record.summaries||[]).filter(item=>item.state==='missing').map(item=>({record,track:item.track})));
    const tags=records.filter(record=>record.tag==='missing'&&record.subs?.some(succeeded));
    const translations=records.flatMap(record=>{const track=translation(record,source,target);return track?[{record,track}]:[];});
    const unknown=records.filter(record=>!Array.isArray(record.subs)||record.tag==='unknown'||record.summaries?.some(item=>item.state==='unknown')).length;
    return {subtitles,summaries,tags,translations,unknown};
  }
  return Object.freeze({language,tracks,succeeded,job,summary,tag,translation,plan});
});
