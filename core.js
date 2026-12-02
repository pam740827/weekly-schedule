// 純邏輯：不碰 DOM 與 Firebase，方便測試。以一般 <script> 載入，掛在 window.Core。
(function(){
  function normalizeEmail(s){return String(s||'').trim().toLowerCase();}
  function lower(list){return (list||[]).map(normalizeEmail);}

  // 依資料判斷目前使用者在這份行程表的角色
  function roleFor(schedule,uid,email){
    if(!schedule)return null;
    if(uid&&schedule.ownerUid===uid)return 'owner';
    const e=normalizeEmail(email);
    if(!e)return null;
    if(lower(schedule.editors).includes(e))return 'editor';
    if(lower(schedule.viewers).includes(e))return 'viewer';
    return null;
  }
  function canEdit(role){return role==='owner'||role==='editor';}
  function eventDocId(personId,season){return `${personId}_${season}`;}

  // 回傳新的 {editors, viewers}，不改動傳入的物件
  function addShare(schedule,email,level){
    const e=normalizeEmail(email);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))throw new Error('invalid');
    if(e===normalizeEmail(schedule.ownerEmail))throw new Error('self');
    const {editors,viewers}=removeShare(schedule,e);
    if(level==='edit')editors.push(e);else viewers.push(e);
    return {editors,viewers};
  }
  function removeShare(schedule,email){
    const e=normalizeEmail(email);
    return {
      editors:lower(schedule.editors).filter(x=>x!==e),
      viewers:lower(schedule.viewers).filter(x=>x!==e),
    };
  }

  function debounce(fn,ms){
    let timer=null;
    const d=function(){
      if(timer!==null)clearTimeout(timer);
      timer=setTimeout(()=>{timer=null;fn();},ms);
    };
    d.flush=function(){
      if(timer===null)return;
      clearTimeout(timer);timer=null;fn();
    };
    d.pending=function(){return timer!==null;};
    return d;
  }

  window.Core={normalizeEmail,roleFor,canEdit,eventDocId,addShare,removeShare,debounce};
})();
