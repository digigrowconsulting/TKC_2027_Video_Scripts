/* EverBold Studio shared-data adapter. Supabase public anon key + RLS. */
"use strict";
let studioDb=null,studioRole=null,studioChannel=null;
const studioCfg=window.STUDIO_CONFIG||{};
if(studioCfg.supabaseUrl&&studioCfg.supabaseAnonKey&&window.supabase){
 studioDb=window.supabase.createClient(studioCfg.supabaseUrl,studioCfg.supabaseAnonKey);
}
const authSection=document.createElement("section");
authSection.id="studioAuth";
authSection.className="setting";
authSection.innerHTML='<div class="hero"><div class="eyebrow">Private production workspace</div><h1>Welcome to the studio.</h1><p class="muted">Sign in with your authorised email address. Gerry should use gerry@thekickcompany.com.</p></div><div class="panel"><label>Email<input id="studioEmail" class="field" type="email" autocomplete="email"></label><label>Password<input id="studioPassword" class="field" type="password" autocomplete="current-password"></label><div class="actions"><button id="studioLogin" class="btn primary">Sign in</button><button id="studioSignup" class="btn">Create account</button><button id="studioReset" class="btn">Reset password</button></div><p id="studioAuthMessage" class="notice">Only authorised members can access shared production data.</p></div>';
document.querySelector("main").prepend(authSection);
const authMsg=x=>document.getElementById("studioAuthMessage").textContent=x;
const showAuth=()=>{["home","detail","settings"].forEach(x=>document.getElementById(x).classList.add("hidden"));authSection.classList.remove("hidden")};
const showStudio=()=>{authSection.classList.add("hidden");showHome()};
const signout=document.createElement("button");signout.className="btn mini";signout.textContent="Sign out";signout.onclick=async()=>{if(studioDb)await studioDb.auth.signOut();studioRole=null;showAuth()};
document.querySelector("header .topbuttons").append(signout);
async function studioLoad(){
 const {data,error}=await studioDb.from("studio_videos").select("video_id,status,checks,notes,script");
 if(error){authMsg("Data error: "+error.message);return}
 for(const v of data||[]){state.videos[v.video_id]={status:v.status,checks:v.checks||[],notes:v.notes||""};state.scripts[v.video_id]=v.script||""}
 const {data:settings}=await studioDb.from("studio_settings").select("sharepoint_url").eq("id",1).maybeSingle();if(settings)state.sharelink=settings.sharepoint_url||"";
 save();if(!document.getElementById("detail").classList.contains("hidden"))renderDetail();else renderHome();
}
async function studioStart(){
 const {data:{user}}=await studioDb.auth.getUser();if(!user){showAuth();return}
 const {data:member,error}=await studioDb.from("studio_members").select("role").eq("user_id",user.id).maybeSingle();
 if(error||!member){authMsg("Account not yet approved. Ask EverBold to authorise your email.");showAuth();return}
 studioRole=member.role;
 await studioLoad();showStudio();
 if(studioChannel)await studioDb.removeChannel(studioChannel);
 studioChannel=studioDb.channel("production-updates").on("postgres_changes",{event:"UPDATE",schema:"public",table:"studio_videos"},()=>studioLoad()).subscribe();
}
async function studioSync(i){
 if(!studioDb||!studioRole)return;
 const v=state.videos[i]||{};
 const update={status:getStatus(i),checks:v.checks||[],notes:v.notes||""};
 if(studioRole==="agency")update.script=state.scripts[i]||"";
 const {error}=await studioDb.from("studio_videos").update(update).eq("video_id",i);
 if(error){alert("Could not save to shared workspace: "+error.message);await studioLoad()}
}
document.getElementById("studioLogin").onclick=async()=>{
 const {error}=await studioDb.auth.signInWithPassword({email:document.getElementById("studioEmail").value.trim(),password:document.getElementById("studioPassword").value});
 if(error)authMsg(error.message);else await studioStart();
};
document.getElementById("studioSignup").onclick=async()=>{
 const {error}=await studioDb.auth.signUp({email:document.getElementById("studioEmail").value.trim(),password:document.getElementById("studioPassword").value});
 authMsg(error?error.message:"Check your email to confirm the account, then ask EverBold to approve access.");
};
document.getElementById("studioReset").onclick=async()=>{
 const email=document.getElementById("studioEmail").value.trim();if(!email){authMsg("Enter your email first.");return}
 const {error}=await studioDb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
 authMsg(error?error.message:"Check your email for reset instructions.");
};
if(studioDb){
 showAuth();
 const oldSetStatus=setStatus;setStatus=function(s){oldSetStatus(s);studioSync(selected)};
 const oldSaveNotes=saveNotes;saveNotes=function(){oldSaveNotes();studioSync(selected)};
 const oldToggleCheck=toggleCheck;toggleCheck=function(j,v){oldToggleCheck(j,v);studioSync(selected)};
 const oldSaveScript=saveScript;saveScript=function(){if(studioRole!=="agency"){alert("Only EverBold agency users may edit approved scripts.");return}oldSaveScript();studioSync(Number(document.getElementById("scriptSelect").value))};
 const oldSaveLink=saveLink;saveLink=function(){if(studioRole!=="agency"){alert("Only EverBold can change the shared upload link.");return}oldSaveLink();studioDb.from("studio_settings").update({sharepoint_url:state.sharelink}).eq("id",1).then(({error})=>{if(error)alert("SharePoint link did not sync: "+error.message)})};
 const oldShowSettings=showSettings;showSettings=function(){if(!studioRole){showAuth();return}oldShowSettings();if(studioRole!=="agency"){document.getElementById("scriptText").readOnly=true;document.getElementById("sharelink").readOnly=true}};
 const oldShowHome=showHome;showHome=function(){if(!studioRole){showAuth();return}oldShowHome()};
 const oldOpenVideo=openVideo;openVideo=function(i){if(!studioRole){showAuth();return}oldOpenVideo(i)};
 studioDb.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"){studioRole=null;showAuth()}});
 studioStart();
 const note=document.querySelector("#home .notice");if(note)note.textContent="Shared progress and notes sync between authorised accounts. Changes may take a moment to appear.";
}else{
 authSection.remove();signout.remove();
}
