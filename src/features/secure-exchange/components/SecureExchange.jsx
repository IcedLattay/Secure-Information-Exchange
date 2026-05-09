import { useState } from "react";

import {
  keyExpansion,
  encryptBlock,
  decryptBlock
} from "../utils/aes";

import {
  computePublicValue,
  computeSharedSecret,
  deriveAESKey,
  chunkMessage,
  bytesToHex,
  stringToBytes,
} from "../utils/crypto";

import {
  GlossButton,
  SectionLabel,
  Divider,
  Formula,
  StatusTag,
  InfoCard
} from "./UI";

import secureLogo from "../../../assets/lock.png";

const P=199,G=127;
const STEPS=["Setup","Key Exchange","AES Key","Encrypt","Decrypt"];

// ─── Shared style tokens ──────────────────────────────────────────────────────
const pinkGrad = "linear-gradient(180deg,#ff9fc6 0%,#ff4488 30%,#e8005a 70%,#cc0050 100%)";
const chromeGrad = "linear-gradient(180deg,#e8e8e8 0%,#c8c8c8 50%,#b0b0b0 100%)";
const panelBg = "linear-gradient(180deg,#f8f8f8 0%,#ededed 100%)";

export default function SecureExchange(){
  const [privA,setPrivA]=useState(57);
  const [privB,setPrivB]=useState(167);
  const [message,setMessage]=useState("The Mandalorian Must Always Recite, This is The Way!");
  const [step,setStep]=useState(0);
  const [result,setResult]=useState(null);

  function compute() {
    const pubA = computePublicValue(privA);
    const pubB = computePublicValue(privB);
  
    const sharedA = computeSharedSecret(pubB, privA);
    const sharedB = computeSharedSecret(pubA, privB);
  
    const { keyBytes: key, hexStr: keyHex } = deriveAESKey(sharedA);
    const roundKeys = keyExpansion(key);
  
    const chunks = chunkMessage(message);
  
    const encryptedChunks = chunks.map(ch => {
      const bytes = stringToBytes(ch);
      return encryptBlock(bytes, roundKeys);
    });
  
    const allEnc = encryptedChunks.flat();
  
    const decChunks = [];
    for (let i = 0; i < allEnc.length; i += 16) {
      decChunks.push(allEnc.slice(i, i + 16));
    }
  
    const decryptedChunks = decChunks.map(bl => decryptBlock(bl, roundKeys));
  
    const decrypted = decryptedChunks
      .flat()
      .map(b => String.fromCharCode(b))
      .join("")
      .replace(/@+$/, "");
  
    setResult({
      pubA,
      pubB,
      sharedA,
      sharedB,
      keyHex,
      chunks,
      encryptedChunks,
      decryptedChunks,
      decrypted,
      key
    });
  
    setStep(1);
  }

  return (
    <div style={{
      minHeight:"calc(100vh - 48px)",
      background:"linear-gradient(135deg,#e0e0e0 0%,#d0d0d0 100%)",
      fontFamily:"'Nunito',sans-serif",
      paddingBottom:48,
    }}>
      {/* Header */}
      <div style={{
        background:"linear-gradient(180deg,#aaa 0%,#888 40%,#777 60%,#999 100%)",
        borderBottom:"3px solid #555",
        boxShadow:"0 4px 14px rgba(0,0,0,0.35)",
      }}>
        <div style={{
          background:"linear-gradient(180deg,#ff9fc6 0%,#f0005e 45%,#cc0050 70%,#ff4d88 100%)",
          borderTop:"2px solid #ffadd0",borderBottom:"2px solid #880030",
          padding:"16px 28px",display:"flex",alignItems:"center",gap:14,
        }}>
          {/* glossy orb */}
          <img
            src={secureLogo}
            alt="Secure Exchange Logo"
            style={{
              width: 40,
              height: 40,
              objectFit: "contain",
              flexShrink: 0
            }}
          />
          <div>
            <div style={{fontSize:21,fontWeight:800,color:"#fff",letterSpacing:1,
              textShadow:"0 2px 4px rgba(0,0,0,0.35),0 0 24px rgba(255,160,200,0.5)"}}>
              SECURE INFORMATION EXCHANGE
            </div>
            <div style={{fontSize:10,color:"#ffcce0",fontWeight:700,letterSpacing:2,
              textShadow:"0 1px 2px rgba(0,0,0,0.3)"}}>
              DIFFIE-HELLMAN  ·  AES-128  ·  p={P}  g={G}
            </div>
          </div>
        </div>
      </div>

      <div style={{maxWidth:900,margin:"0 auto",padding:"0 20px"}}>

        {/* Step tabs */}
        <div style={{display:"flex",gap:3,paddingTop:20,paddingBottom:0}}>
          {STEPS.map((label,i)=>{
            const active=i===step;
            const done=result&&i<step;
            return (
              <div key={i} style={{
                flex:1,textAlign:"center",padding:"9px 4px",
                borderRadius:"12px 12px 0 0",
                border:"2px solid",borderBottom:"none",
                fontSize:10,fontWeight:800,letterSpacing:1,
                background: active ? pinkGrad : done ? "linear-gradient(180deg,#ffd0e4,#ff90bb)" : chromeGrad,
                borderColor: active ? "#880030" : done ? "#cc0050" : "#aaa",
                color: active ? "#fff" : done ? "#7a0030" : "#666",
                textShadow: active ? "0 1px 2px rgba(0,0,0,0.3)" : "none",
                boxShadow: active ? "0 -2px 10px rgba(232,0,90,0.35)" : "none",
              }}>
                <span style={{opacity:0.6,marginRight:4}}>{i+1}.</span>{label.toUpperCase()}
              </div>
            );
          })}
        </div>

        {/* Main panel */}
        <div style={{
          background:panelBg,
          border:"2px solid #bbb",borderTop:"3px solid #e8005a",
          borderRadius:"0 0 18px 18px",padding:"26px 28px",
          boxShadow:"0 8px 28px rgba(0,0,0,0.18),inset 0 1px 0 #fff",
        }}>

          {/* ── STEP 0: Setup ─────────────────────────────── */}
          {step===0&&(
            <div>
              <SectionLabel>Configure Simulation</SectionLabel>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
                <div>
                  <SectionLabel>Private Key A (decimal)</SectionLabel>
                  <input type="number" min={0} max={255} value={privA}
                    onChange={e=>setPrivA(Number(e.target.value))}
                    style={inputStyle}/>
                  <div style={hintStyle}>
                    ASCII: <span style={{color:"#cc0050",fontWeight:800}}>'{String.fromCharCode(privA)}'</span>
                    {" "}(0x{privA.toString(16).toUpperCase().padStart(2,"0")})
                  </div>
                </div>
                <div>
                  <SectionLabel>Private Key B (decimal)</SectionLabel>
                  <input type="number" min={0} max={255} value={privB}
                    onChange={e=>setPrivB(Number(e.target.value))}
                    style={inputStyle}/>
                  <div style={hintStyle}>
                    ASCII: <span style={{color:"#cc0050",fontWeight:800}}>'{String.fromCharCode(privB)}'</span>
                    {" "}(0x{privB.toString(16).toUpperCase().padStart(2,"0")})
                  </div>
                </div>
              </div>
              <div style={{marginBottom:24}}>
                <SectionLabel>Message to Encrypt</SectionLabel>
                <textarea value={message} onChange={e=>setMessage(e.target.value)}
                  style={{...inputStyle,width:"100%",minHeight:80,resize:"none",overflowY:"auto"}}/>
                <div style={hintStyle}>
                  {message.length} chars · {Math.ceil(message.length/16)||1} block(s)
                </div>
              </div>
              <GlossButton onClick={compute}>▶ RUN SIMULATION</GlossButton>
            </div>
          )}

          {/* ── STEP 1: Key Exchange ──────────────────────── */}
          {step===1&&result&&(
            <div>
              <SectionLabel>Diffie-Hellman Key Exchange</SectionLabel>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:18}}>
                {[["Prime (p)",P],["Generator (g)",G],["Private Key A",privA],["Private Key B",privB]]
                  .map(([l,v])=><InfoCard key={l} label={l} value={v}/>)}
              </div>
              <Divider/>
              <SectionLabel>Public Value Computation</SectionLabel>
              <Formula>g<sup>a</sup> mod p = {G}<sup>{privA}</sup> mod {P} = <span style={{color:"#e8005a",fontWeight:800}}>{result.pubA}</span></Formula>
              <Formula>g<sup>b</sup> mod p = {G}<sup>{privB}</sup> mod {P} = <span style={{color:"#e8005a",fontWeight:800}}>{result.pubB}</span></Formula>
              <Divider/>
              <SectionLabel>Shared Secret Verification</SectionLabel>
              <Formula>{result.pubB}<sup>{privA}</sup> mod {P} = <span style={{color:"#e8005a",fontWeight:800}}>{result.sharedA}</span> <span style={{color:"#888"}}>(computed by A)</span></Formula>
              <Formula>{result.pubA}<sup>{privB}</sup> mod {P} = <span style={{color:"#e8005a",fontWeight:800}}>{result.sharedB}</span> <span style={{color:"#888"}}>(computed by B)</span></Formula>
              <StatusTag ok={result.sharedA===result.sharedB}>
                {result.sharedA===result.sharedB ? `✓ Shared secret = ${result.sharedA}` : "✗ Mismatch!"}
              </StatusTag>
            </div>
          )}

          {/* ── STEP 2: AES Key ───────────────────────────── */}
          {step===2&&result&&(
            <div>
              <SectionLabel>AES-128 Key Derivation</SectionLabel>
              <p style={{fontSize:13,color:"#555",marginBottom:16,lineHeight:1.7}}>
                Shared key <strong style={{color:"#e8005a"}}>{result.sharedA}</strong> is expressed as ASCII digit characters,
                then expanded into a 128-bit key using a repeating pattern rule.
              </p>
              <div style={{
                background:"linear-gradient(180deg,#fff6f9,#ffe8f0)",
                border:"1px solid #ffb0cc",borderRadius:10,padding:"14px 18px",marginBottom:16,
              }}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,fontSize:12,color:"#555",fontWeight:700}}>
                  <div><span style={{color:"#cc0050"}}>1 digit:</span> repeat XC XC...</div>
                  <div><span style={{color:"#cc0050"}}>2 digits:</span> repeat XYDD XYDD...</div>
                  <div><span style={{color:"#cc0050"}}>3 digits:</span> XYZF XYZF... (truncated)</div>
                </div>
              </div>
              <Formula>
                {result.sharedA} → digits: "{String(result.sharedA).split("").join(" ")}"
                <span style={{color:"#888",marginLeft:8}}>({String(result.sharedA).length} digit{String(result.sharedA).length!==1?"s":""})</span>
              </Formula>
              <SectionLabel style={{marginTop:14}}>128-bit AES Key (Hex)</SectionLabel>
              <div style={{
                background:"linear-gradient(180deg,#1a0a1e,#0d050f)",
                border:"2px solid #e8005a",borderRadius:12,
                padding:"16px 20px",
                fontFamily:"'Courier New',monospace",fontSize:16,
                color:"#ff80cc",letterSpacing:3,wordBreak:"break-all",
                boxShadow:"0 0 24px rgba(232,0,90,0.25),inset 0 1px 0 rgba(255,128,200,0.08)",
              }}>
                {result.keyHex.toUpperCase()}
              </div>
              <div style={{marginTop:8,fontFamily:"'Courier New',monospace",fontSize:12,color:"#aaa"}}>
                As text: {result.key.map((b,i)=>(
                  <span key={i} style={{color:i%2===0?"#cc0050":"#888"}}>{String.fromCharCode(b)}</span>
                ))}
              </div>
            </div>
          )}

          {/* ── STEP 3: Encrypt ───────────────────────────── */}
          {step===3&&result&&(
            <div>
              <SectionLabel>AES-128 Encryption</SectionLabel>
              <p style={{fontSize:13,color:"#555",marginBottom:16,lineHeight:1.7}}>
                Message split into 16-character (128-bit) blocks. Last block padded with '@' if needed.
              </p>
              {result.chunks.map((chunk,i)=>(
                <div key={i} style={{
                  background:"linear-gradient(180deg,#fff,#f5f5f5)",
                  border:"2px solid #e0e0e0",borderTop:"3px solid #ff80aa",
                  borderRadius:12,padding:"14px 18px",marginBottom:12,
                  boxShadow:"0 3px 10px rgba(0,0,0,0.07),inset 0 1px 0 #fff",
                }}>
                  <div style={{
                    display:"inline-block",
                    background:pinkGrad,color:"#fff",
                    fontSize:10,fontWeight:800,padding:"3px 12px",borderRadius:20,
                    marginBottom:10,letterSpacing:1,
                    boxShadow:"0 2px 6px rgba(232,0,90,0.35)",
                  }}>BLOCK {i+1}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                    <div>
                      <div style={{fontSize:10,fontWeight:800,color:"#aaa",letterSpacing:1,marginBottom:4}}>PLAINTEXT</div>
                      <div style={{color:"#cc6600",fontWeight:800,fontSize:14,fontFamily:"'Courier New',monospace"}}>"{chunk}"</div>
                      <div style={{color:"#ccc",fontSize:11,fontFamily:"'Courier New',monospace",marginTop:3}}>
                        {chunk.split("").map(c=>c.charCodeAt(0).toString(16).toUpperCase().padStart(2,"0")).join(" ")}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize:10,fontWeight:800,color:"#aaa",letterSpacing:1,marginBottom:4}}>CIPHERTEXT</div>
                      <div style={{color:"#0055cc",fontSize:11,fontFamily:"'Courier New',monospace",wordBreak:"break-all",lineHeight:1.6}}>
                        {bytesToHex(result.encryptedChunks[i])}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div style={{
                background:"linear-gradient(180deg,#eef3ff,#d8e8ff)",
                border:"2px solid #88aaee",borderRadius:12,padding:"14px 18px",marginTop:4,
              }}>
                <div style={{fontSize:10,fontWeight:800,color:"#4466aa",letterSpacing:1,marginBottom:6}}>FULL CIPHERTEXT (concatenated)</div>
                <div style={{fontFamily:"'Courier New',monospace",fontSize:11,color:"#0044aa",wordBreak:"break-all",lineHeight:1.7}}>
                  {result.encryptedChunks.flat().map(b=>b.toString(16).toUpperCase().padStart(2,"0")).join(" ")}
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 4: Decrypt ───────────────────────────── */}
          {step===4&&result&&(
            <div>
              <SectionLabel>AES-128 Decryption</SectionLabel>
              <p style={{fontSize:13,color:"#555",marginBottom:16,lineHeight:1.7}}>
                Receiver splits ciphertext into 16-byte blocks, decrypts each, concatenates, strips '@' padding.
              </p>
              {result.decryptedChunks.map((block,i)=>(
                <div key={i} style={{
                  background:"linear-gradient(180deg,#fff,#f5f5f5)",
                  border:"2px solid #e0e0e0",borderTop:"3px solid #66dd99",
                  borderRadius:12,padding:"14px 18px",marginBottom:12,
                  boxShadow:"0 3px 10px rgba(0,0,0,0.07),inset 0 1px 0 #fff",
                }}>
                  <div style={{
                    display:"inline-block",
                    background:"linear-gradient(180deg,#88eebb,#22aa66)",color:"#fff",
                    fontSize:10,fontWeight:800,padding:"3px 12px",borderRadius:20,
                    marginBottom:10,letterSpacing:1,
                    boxShadow:"0 2px 6px rgba(0,180,80,0.35)",
                  }}>BLOCK {i+1}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                    <div>
                      <div style={{fontSize:10,fontWeight:800,color:"#aaa",letterSpacing:1,marginBottom:4}}>CIPHERTEXT</div>
                      <div style={{color:"#0055cc",fontSize:11,fontFamily:"'Courier New',monospace",wordBreak:"break-all",lineHeight:1.6}}>
                        {bytesToHex(result.encryptedChunks[i])}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize:10,fontWeight:800,color:"#aaa",letterSpacing:1,marginBottom:4}}>DECRYPTED</div>
                      <div style={{color:"#007733",fontWeight:800,fontSize:14,fontFamily:"'Courier New',monospace"}}>
                        "{block.map(b=>String.fromCharCode(b)).join("")}"
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {/* recovered */}
              <div style={{
                background:"linear-gradient(180deg,#f0fff5,#ccf5dd)",
                border:"3px solid #44cc77",borderRadius:14,padding:"18px 22px",marginTop:8,
                boxShadow:"0 4px 14px rgba(0,180,80,0.15)",
              }}>
                <div style={{fontSize:10,fontWeight:800,color:"#008833",letterSpacing:1,marginBottom:8}}>✓ ORIGINAL MESSAGE RECOVERED</div>
                <div style={{fontSize:16,fontWeight:800,color:"#005522",fontFamily:"'Courier New',monospace"}}>
                  "{result.decrypted}"
                </div>
                <StatusTag ok={result.decrypted===message}>
                  {result.decrypted===message ? "✓ Perfect match with original!" : "✗ Mismatch — check keys"}
                </StatusTag>
              </div>
            </div>
          )}

          {/* Navigation */}
          {result&&(
            <div style={{display:"flex",gap:10,marginTop:24,alignItems:"center",justifyContent:"space-between"}}>
              <GlossButton variant="chrome" onClick={()=>setStep(s=>Math.max(0,s-1))} disabled={step===0}>
                ← Prev
              </GlossButton>
              <GlossButton variant="chrome" onClick={()=>{setStep(0);setResult(null);}} style={{fontSize:12}}>
                ↺ Reset
              </GlossButton>
              <GlossButton onClick={()=>setStep(s=>Math.min(4,s+1))} disabled={step===4}>
                Next →
              </GlossButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  boxSizing:"border-box",
  background:"linear-gradient(180deg,#d8d8d8 0%,#f8f8f8 15%,#fff 100%)",
  border:"2px solid #aaa",borderRadius:8,
  padding:"9px 14px",
  fontFamily:"'Nunito',sans-serif",fontSize:14,color:"#333",
  boxShadow:"inset 0 2px 6px rgba(0,0,0,0.12)",
  outline:"none",width:"100%",
};

const hintStyle = {
  fontSize:12,color:"#888",marginTop:5,fontWeight:600,
};
