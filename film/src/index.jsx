import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {registerRoot,Composition,AbsoluteFill,Audio,staticFile,useCurrentFrame,useVideoConfig,delayRender,continueRender,spring,cancelRender} from 'remotion';
import {build} from './scene.js';
const FONTS=[['Cap','fonts/Poppins-Bold.ttf'],['Sub','fonts/LiberationSans-Bold.ttf']];
// 1-3 ord ad gangen
const chunksOf=tl=>{const out=[];for(const g of tl.seg){let c=[];g.words.forEach((w,i)=>{c.push(w);const len=c.map(x=>x.w).join(' ').length,n=g.words[i+1];if(/[.,!?]"?$/.test(w.w)||c.length>=3||!n||len+n.w.length>14){out.push(c);c=[]}})}return out};
const Caption=({ch})=>{const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps;
  let i=ch.length-1;while(i>0&&ch[i][0].t>t+.02)i--;const c=ch[i];if(t>c.at(-1).e+.3||t<c[0].t-.05)return null;
  const s=c.map(w=>w.w).join(' ').replace(/"/g,'').replace(/,$/,'').toUpperCase(),end=c.at(-1).w,loud=/!"?$/.test(end),
    p=spring({frame:f-Math.round(c[0].t*fps)+2,fps,config:{damping:9,stiffness:300,mass:.45}}),size=(s.length>13?88:104)*(loud?1.18:1);
  return <div style={{position:'absolute',top:'65%',width:'100%',display:'flex',justifyContent:'center',transform:`translateY(-60px) scale(${.6+.4*p}) rotate(${(i%2?-2:2)*(loud?2:1)}deg)`}}>
    <span style={{fontFamily:'Sub',fontSize:Math.min(size,1500/Math.max(s.length,1)),color:loud?'#ff5a3c':/[.?]"?$/.test(end)?'#ffd02e':'#fff',whiteSpace:'nowrap',WebkitTextStroke:'18px #241820',paintOrder:'stroke fill',textShadow:'0 8px 10px rgba(0,0,0,.45)'}}>{s}</span></div>};
const Video=({tl})=>{const cv=useRef(null),f=useCurrentFrame(),{fps}=useVideoConfig(),ch=useMemo(()=>chunksOf(tl),[tl]);const[draw,setDraw]=useState(null);const[h]=useState(()=>delayRender('scene',{timeoutInMilliseconds:240000}));
  useEffect(()=>{(async()=>{await Promise.all(FONTS.map(async([n,u])=>{const x=new FontFace(n,`url(${staticFile(u)})`);await x.load();document.fonts.add(x)}));
    const d=build(cv.current,tl);setDraw(()=>d)})().catch(cancelRender)},[]);
  useLayoutEffect(()=>{if(draw){draw(f/fps);continueRender(h)}},[f,draw]);
  return <AbsoluteFill style={{background:'#000'}}><canvas ref={cv} style={{width:1080,height:1920}}/>{draw&&<Caption ch={ch}/>}<Audio src={staticFile('voice.wav')}/><Audio src={staticFile('sfx.wav')} volume={.9}/></AbsoluteFill>};
registerRoot(()=><Composition id="film" component={Video} width={1080} height={1920} fps={30} durationInFrames={30}
  defaultProps={{tl:{end:1,b:[],seg:[],env:[]}}} calculateMetadata={({props})=>({durationInFrames:Math.ceil(props.tl.end*30)})}/>);
