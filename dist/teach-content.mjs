// 教學內容：病例皆為虛構。expect 由 tests.mjs 對照 clinical.mjs／nhi.mjs，頁面顯示的工具結果為即時計算。
const yes=(...ids)=>Object.fromEntries(ids.map(id=>[id,'yes']));
const nhiCkd={...yes('program','ras','exclusion','one','product'),claimEgfr:38,claimUacr:420};
const glpCv=yes('t2','event','max','noCombo','product');

export const CASES=[
 {id:'c1',title:'健檢 HbA1c 6.8%，空腹血糖卻未達標',tag:'確認性檢驗',
  stem:'52 歲男性，健檢發現異常，無多尿、多渴或體重下降。無已知心腎疾病，尚未用藥。',
  facts:[['HbA1c','6.8%'],['FPG','118 mg/dL'],['兩週後重驗 HbA1c','6.9%'],['eGFR','88'],['UACR','12 mg/g'],['BMI','27.5']],
  steps:[
   {kind:'diagnose',label:'只有首次檢驗',input:{age:52,a1c:6.8,fpg:118},expect:'confirm',note:'兩項結果不一致且沒有明確高血糖時，不能下診斷。應重複「超過閾值」的那一項，也就是 HbA1c，同時想想有無影響檢驗的因素。'},
   {kind:'diagnose',label:'加入重驗結果',input:{age:52,a1c:6.8,fpg:118,repeatType:'a1c',repeat:6.9},expect:'diabetes',note:'HbA1c 兩次達標即確診，即使 FPG 未達 126 mg/dL 也一樣。'},
   {kind:'treatment',label:'類型確認為第 2 型後',input:{age:52,kind:'t2',reviewed:true,a1c:6.9,fpg:118,egfr:88,uacr:12,bmi:27.5},expectCards:['體重也是治療目標','一般成人第 2 型：依目標選藥','Metformin 腎功能核對'],note:'無心腎共病時，依降糖幅度、體重、低血糖風險、費用與偏好共同決定。'},
   {kind:'nhi',label:'若想直接使用 GLP-1 RA',key:'glp',values:{...yes('t2','noCombo','product'),combo:'no',claimA1c:6.9},expect:'fail',note:'臨床上可討論，但一般路徑要求前置治療至少 6 個月且 HbA1c >8.5%，此時不符合。'}
  ],
  points:['確診靠兩個異常結果：兩種不同檢驗，或同一檢驗兩次；可同時或分次取得。','結果不一致時，只重複超標的那項，並以確認結果判定。','診斷成立不等於知道類型，選藥前仍要由醫師確認。'],
  refs:'ADA 2026 Table 2.1、Rec 2.1b、2.3、9.5、9.6；健保 5.1.3.2',
  load:{tab:'diagnosis',fields:{age:52,a1c:6.8,fpg:118,repeatType:'a1c',repeat:6.9,egfr:88,uacr:12,bmi:27.5}}},

 {id:'c2',title:'用 ESA 的 CKD 患者，HbA1c 只有 5.9%',tag:'HbA1c 失真 × CKD',
  stem:'66 歲女性，已知 CKD 超過一年，腎性貧血使用 ESA，Hb 9.4 g/dL。腎臟科抽血發現血糖偏高，未用過降血糖藥。目前已用最大耐受劑量 ARB 超過 4 週，並參加 Pre-ESRD 計畫；已核對 2.16 排除條件，均未符合。',
  facts:[['HbA1c','5.9%（ESA 使用中）'],['FPG','134 mg/dL'],['OGTT 2 小時','214 mg/dL'],['eGFR','38'],['UACR','420 mg/g'],['BMI','26']],
  steps:[
   {kind:'diagnose',label:'勾選 HbA1c 可能失真',input:{age:66,unreliable:true,a1c:5.9,fpg:134,ogtt:214},expect:'diabetes',note:'HbA1c 不列入判讀。FPG 與 OGTT 兩項血漿葡萄糖都達標，已可確診。'},
   {kind:'treatment',label:'第 2 型、CKD 已確認',input:{age:66,kind:'t2',reviewed:true,unreliable:true,a1c:5.9,fpg:134,egfr:38,uacr:420,bmi:26,ckd:true},expectCards:['CKD：整合腎臟與心血管保護','Metformin 腎功能核對'],note:'eGFR 38 不新啟用 metformin。SGLT2 抑制劑在此是為了腎心保護，降糖效果會因 eGFR <45 而減弱。'},
   {kind:'nhi',label:'SGLT2｜CKD 獨立適應症',key:'ckd',values:nhiCkd,expect:'pass',note:'eGFR 38、UACR 420 都在 25–60 與 200–5000 範圍內。工具只核對所填條件，實際給付仍以審查為準。'}
  ],
  points:['ESA、貧血、輸血、透析會改變 HbA1c 與血糖的關係，應以血漿葡萄糖診斷。','追蹤也不能只看 HbA1c，可改用 fructosamine 或 CGM。','UACR ≥300 mg/g：ACEI/ARB 調到最大耐受，以 UACR 下降 ≥30% 為目標。','仍有白蛋白尿且 eGFR ≥25 時，可加非類固醇 MRA，1 個月時驗血鉀。此藥不在本工具的健保核對範圍。'],
  refs:'ADA 2026 Table 2.3、Rec 2.4、6.1、9.10、11.2、11.6a、11.7a、11.8；健保 2.16',
  load:{tab:'therapy',fields:{age:66,kind:'t2',unreliable:true,a1c:5.9,fpg:134,ogtt:214,egfr:38,uacr:420,bmi:26,ckd:true,reviewed:true},nhi:{key:'ckd',values:nhiCkd}}},

 {id:'c3',title:'血糖 188，卻持續嘔吐、呼吸深快',tag:'正常血糖 DKA',
  stem:'47 歲男性，第 2 型糖尿病，用 metformin 與 empagliflozin。腸胃炎 2 天，進食極少，仍照常服藥。到院時持續嘔吐、呼吸深快、明顯脫水。',
  facts:[['隨機血糖','188 mg/dL'],['用藥','SGLT2 抑制劑'],['誘因','急病、禁食、脫水'],['待驗','β-hydroxybutyrate、血氣、電解質']],
  steps:[
   {kind:'diagnose',label:'勾選急症警訊',input:{age:47,kind:'t2',alarm:true,random:188,medSglt:true},expect:'emergency',note:'血糖未達 200 mg/dL 不能排除 DKA。工具依臨床警訊優先分流，不看血糖高低。'},
   {kind:'treatment',label:'治療規劃',input:{age:47,kind:'t2',reviewed:true,alarm:true,random:188,medSglt:true,medMet:true},expectCards:['優先急症評估'],blocked:true,note:'急症未處理前，工具不產生門診選藥建議。'}
  ],
  points:['DKA 準則：血糖 ≥200 mg/dL 或已有糖尿病史；BOHB ≥3.0 mmol/L 或尿酮 ≥2+；pH <7.3 及／或 HCO₃⁻ <18 mmol/L。','既有糖尿病史本身已符合第一項，所以血糖正常不影響判斷。','疑似時立即停用 SGLT2 抑制劑並評估治療。','預防靠病假日計畫：急病、長時間禁食、重症時暫停；擇期手術前 3–4 天停藥。','有 DKA 風險者要衛教症狀並提供酮體檢測工具，也不建議生酮飲食。'],
  refs:'ADA 2026 Table 9.2、Table 16.1、Rec 9.39、16.16',
  load:{tab:'diagnosis',fields:{age:47,kind:'t2',alarm:true,random:188,medSglt:true,medMet:true}}},

 {id:'c4',title:'心肌梗塞後，HbA1c 7.6% 能用 GLP-1 RA 嗎？',tag:'ASCVD × 健保路徑',
  stem:'61 歲男性，2 年前心肌梗塞接受 PCI。第 2 型糖尿病，用最大耐受劑量 metformin 與 sitagliptin。想討論注射藥物，也想減重。',
  facts:[['HbA1c','7.6%'],['eGFR','72'],['UACR','18 mg/g'],['BMI','31'],['病史','MI、冠狀動脈再通術'],['目前用藥','Metformin、DPP-4 抑制劑']],
  steps:[
   {kind:'treatment',label:'目前處方',input:{age:61,kind:'t2',reviewed:true,a1c:7.6,egfr:72,uacr:18,bmi:31,ascvd:true,medMet:true,medDpp:true},expectCards:['ASCVD：納入有實證的心血管保護藥物','體重也是治療目標'],note:'ASCVD 的用藥選擇不以 HbA1c 為前提。'},
   {kind:'treatment',label:'加上 GLP-1 RA 但未停 DPP-4',input:{age:61,kind:'t2',reviewed:true,a1c:7.6,egfr:72,uacr:18,bmi:31,ascvd:true,medMet:true,medDpp:true,medGlp:true},expectCards:['藥物重複機轉'],note:'兩者併用沒有額外降糖效果，應停用 sitagliptin。'},
   {kind:'nhi',label:'走一般路徑',key:'glp',values:{...yes('t2','noCombo','product'),combo:'yes',claimA1c:7.6},expect:'fail',note:'HbA1c 未高於 8.5%，一般路徑不符。'},
   {kind:'nhi',label:'走重大心血管事件路徑',key:'glpCv',values:glpCv,expect:'pass',note:'此路徑沒有 8.5% 與 6 個月門檻，但須有條文列舉的事件，處方也不得併用 DPP-4 或 SGLT2。'}
  ],
  points:['同一個病人，選錯給付路徑就會得到相反結果。','國際指引的「高風險」不等於條文的「曾發生重大事件」。','此路徑不含 lixisenatide，僅限條文指定品項。','ADA／EASD 2026 鼓勵及早合併 SGLT2 與 GLP-1 類藥物，但所列健保 GLP-1 條款不得併用，要向病人說明。'],
  refs:'ADA 2026 Rec 9.7、9.18、9.19；ADA/EASD 2026 摘要；健保 5.1.3.2 第 3、4 款',
  load:{tab:'coverage',fields:{age:61,kind:'t2',a1c:7.6,egfr:72,uacr:18,bmi:31,ascvd:true,medMet:true,medDpp:true,reviewed:true},nhi:{key:'glpCv',values:glpCv}}},

 {id:'c5',title:'82 歲 HbA1c 6.4%，夜間血糖 48',tag:'高齡減藥',
  stem:'82 歲女性，輕中度認知障礙，另有高血壓、CKD G3b 與跌倒病史，由女兒協助用藥。用基礎胰島素、glimepiride、metformin。近一個月兩次夜間冒汗混亂，指尖血糖最低 48 mg/dL。',
  facts:[['最低血糖','48 mg/dL（Level 2）'],['HbA1c','6.4%'],['eGFR','41'],['UACR','60 mg/g'],['BMI','23'],['用藥','Insulin、SU、Metformin']],
  steps:[
   {kind:'diagnose',label:'輸入發作時血糖',input:{age:82,kind:'t2',fpg:48},expect:'low',note:'先處理低血糖並回顧藥物，慢性治療規劃要等這一步之後。'},
   {kind:'treatment',label:'穩定後重新規劃',input:{age:82,kind:'t2',reviewed:true,a1c:6.4,egfr:41,uacr:60,bmi:23,ckd:true,frail:true,hypo:true,medMet:true,medInsulin:true,medSU:true},expectCards:['減少低血糖與治療負擔','Metformin 腎功能核對','CKD：整合腎臟與心血管保護'],note:'HbA1c 6.4% 在這位病人身上是過度治療的訊號，不是控制良好。'}
  ],
  points:['複雜／中等健康狀態：HbA1c 目標 <8.0%，TIR ≥50%，TBR <1%，並以避免低血糖為優先。','任何一次 Level 2 或 3 低血糖都要重新檢視治療計畫。','優先停用 SU，再依血糖紀錄下修基礎胰島素並簡化方案。','開立 glucagon 並教會照顧者；使用胰島素者建議 CGM。','eGFR <45 要重新評估 metformin 並減量，<30 停用。'],
  refs:'ADA 2026 Table 13.2、Rec 6.15、6.16、6.19、9.28、13.5、13.7b、13.14a–c',
  load:{tab:'therapy',fields:{age:82,kind:'t2',a1c:6.4,egfr:41,uacr:60,bmi:23,goal:'8',ckd:true,frail:true,hypo:true,medMet:true,medInsulin:true,medSU:true,reviewed:true}}},

 {id:'c6',title:'34 歲體重掉 8 公斤，是第 1 型還是第 2 型？',tag:'類型判定',
  stem:'34 歲男性，BMI 22，3 個月體重下降 8 公斤，多尿多渴。意識清楚、無嘔吐、呼吸平順。無糖尿病家族史。',
  facts:[['HbA1c','11.8%'],['FPG','290 mg/dL'],['BMI','22'],['待驗','血酮、GAD 抗體']],
  steps:[
   {kind:'diagnose',label:'有症狀、尚未分型',input:{age:34,symptoms:true,suspectT1:true,a1c:11.8,fpg:290},expect:'diabetes',note:'診斷已成立，但檢驗達標無法告訴你類型。'},
   {kind:'treatment',label:'勾選疑似第 1 型',input:{age:34,symptoms:true,suspectT1:true,a1c:11.8,fpg:290,bmi:22},expectCards:['需專科／特殊族群流程'],blocked:true,note:'工具不套用第 2 型選藥流程。當下先驗血酮、排除 DKA，並評估是否需要胰島素。'},
   {kind:'treatment',label:'對照：若分類後確認第 2 型',input:{age:34,kind:'t2',reviewed:true,symptoms:true,a1c:11.8,fpg:290,bmi:22},expectCards:['優先評估胰島素需要'],note:'症狀加 HbA1c >10% 仍要考慮胰島素。之後併用 GLP-1 類藥物，並繼續有益的口服藥。'}
  ],
  points:['成人若發病年輕、非預期體重下降、酮酸中毒或很快需要胰島素，應驗胰島自體抗體。','先驗 GAD；陰性再驗 IA-2 及／或 ZnT8。','C-peptide 只用於已接受胰島素治療者。','ADA 的成人分類流程圖來自白人歐洲族群，用於台灣病人要保留判斷空間。'],
  refs:'ADA 2026 Fig. 2.1、Rec 2.5、2.10、9.20、9.22、9.23',
  load:{tab:'therapy',fields:{age:34,symptoms:true,suspectT1:true,a1c:11.8,fpg:290,bmi:22}}}
];

// ans 為 options 的索引，順序固定。engine 由 tests.mjs 對照引擎。
export const QUIZ=[
 {level:'基礎',q:'無症狀成人，HbA1c 6.8%、FPG 110 mg/dL。下一步是？',options:['已可確診，直接開始治療','重複超過閾值的 HbA1c','判定為糖尿病前期並追蹤','改驗一次隨機血糖即可'],ans:1,why:'兩項不一致時，重複超標的檢驗，並以確認結果判定。',ref:'ADA 2026 Rec 2.1b',engine:{fn:'diagnose',input:{a1c:6.8,fpg:110},expect:'confirm'}},
 {level:'基礎',q:'同一次抽血 HbA1c 6.6%、FPG 130 mg/dL，無症狀。如何判讀？',options:['須隔日再抽一次才算','只能算糖尿病前期','須先完成 OGTT 才算','符合診斷，接著確認類型'],ans:3,why:'兩種不同檢驗都達標可同時取得，不必隔日重抽。',ref:'ADA 2026 Table 2.1',engine:{fn:'diagnose',input:{a1c:6.6,fpg:130},expect:'diabetes'}},
 {level:'基礎',q:'隨機血漿葡萄糖 215 mg/dL，沒有症狀也沒有危象。應如何處理？',options:['安排確認性檢驗','直接診斷糖尿病','立即起始胰島素','排除糖尿病診斷'],ans:0,why:'隨機血糖 ≥200 mg/dL 須伴典型症狀或危象才能單獨確診。',ref:'ADA 2026 Rec 2.1a',engine:{fn:'diagnose',input:{random:215},expect:'confirm'}},
 {level:'基礎',q:'哪一組數值全部落在糖尿病前期範圍？',options:['HbA1c 5.6%、FPG 99、OGTT 139','HbA1c 6.5%、FPG 126、OGTT 200','HbA1c 6.4%、FPG 125、OGTT 199','HbA1c 5.5%、FPG 95、OGTT 130'],ans:2,why:'前期範圍為 HbA1c 5.7–6.4%、FPG 100–125、OGTT 2 小時 140–199 mg/dL。',ref:'ADA 2026 Table 2.2',engine:{fn:'diagnose',input:{a1c:6.4,fpg:125,ogtt:199},expect:'prediabetes'}},
 {level:'基礎',q:'CKD 患者使用 ESA，HbA1c 5.8%、FPG 135、OGTT 2 小時 210 mg/dL。如何判讀？',options:['HbA1c 正常，可排除糖尿病','兩項血糖達標，符合診斷','等 HbA1c ≥6.5% 才能診斷','須先停 ESA 再重驗 HbA1c'],ans:1,why:'改變紅血球週轉的情況應以血漿葡萄糖診斷。',ref:'ADA 2026 Rec 2.4',engine:{fn:'diagnose',input:{unreliable:true,a1c:5.8,fpg:135,ogtt:210},expect:'diabetes'}},
 {level:'基礎',q:'未曾用過 metformin，eGFR 38。關於 metformin 何者正確？',options:['可直接起始足量治療','eGFR ≥30 都可新啟用','併用 SU 後就能起始','不新啟用，評估其他藥物'],ans:3,why:'eGFR <45 不新啟用；已在使用者要重新評估並減量，<30 禁用。',ref:'ADA 2026 第 9、11 章（FDA 2016）',engine:{fn:'treatment',input:{age:60,kind:'t2',reviewed:true,egfr:38},card:'Metformin 腎功能核對',match:'不新啟用'}},
 {level:'基礎',q:'用胰島素的病人血糖 50 mg/dL，意識清楚可自行處理。屬於哪一級？',options:['Level 2 低血糖','Level 1 低血糖','Level 3 低血糖','尚未達低血糖'],ans:0,why:'Level 1 為 54–69，Level 2 為 <54 mg/dL，Level 3 以需他人協助的嚴重事件定義，與數值無關。',ref:'ADA 2026 Table 6.4'},
 {level:'基礎',q:'首次發現 eGFR 52，先前沒有 CKD 紀錄。下一步最恰當的是？',options:['立即診斷 CKD G3a','立即轉介等待透析評估','排除急性因素，確認持續 ≥3 個月','只要 UACR 正常就不必再追'],ans:2,why:'單次異常不足以確認 CKD，要排除急性與暫時性原因。',ref:'ADA 2026 第 11 章',engine:{fn:'treatment',input:{age:60,kind:'t2',reviewed:true,egfr:52},card:'腎臟檢驗異常：確認慢性病程'}},
 {level:'基礎',q:'病人用 sitagliptin，現在要加 semaglutide。何者正確？',options:['建議併用，降糖效果加乘','只有打胰島素時才併用','HbA1c >8.5% 時才可併用','不建議併用，應停 DPP-4'],ans:3,why:'併用沒有額外降糖效果。',ref:'ADA 2026 Rec 9.18',engine:{fn:'treatment',input:{age:60,kind:'t2',reviewed:true,medDpp:true,medGlp:true},card:'藥物重複機轉'}},
 {level:'基礎',q:'使用 empagliflozin 的病人安排擇期手術。何時停藥？',options:['手術當天早上才停藥即可','術前 3–4 天','至少術前 2 週就要停藥','全程都不需要暫停用藥'],ans:1,why:'擇期手術前 3–4 天停藥；非擇期手術者術後要密切監測 DKA。',ref:'ADA 2026 第 16 章'},

 {level:'高階',q:'第 2 型糖尿病需要強化治療，沒有嚴重高血糖或危象。ADA 建議優先哪一類？',options:['GLP-1 類藥物優先於胰島素','基礎胰島素優先於 GLP-1 類','先加 SU，失敗才換其他類別','先加 DPP-4，再疊加 GLP-1'],ans:0,why:'無嚴重高血糖時，GLP-1 類藥物優先於胰島素，用於起始或加藥皆同。',ref:'ADA 2026 Rec 9.21',engine:{fn:'treatment',input:{age:60,kind:'t2',reviewed:true,egfr:70},card:'一般成人第 2 型：依目標選藥',match:'GLP-1 類治療優先於起始胰島素'}},
 {level:'高階',q:'基礎胰島素持續調高後，哪一個表現最提示 overbasalization？',options:['空腹血糖仍高且不曾低血糖','HbA1c 高於目標但血糖波動小','睡前到清晨血糖落差大併低血糖','使用劑量尚未達每公斤 0.1 單位'],ans:2,why:'徵象包括睡前到清晨或餐後到餐前落差大、低血糖、血糖波動大。應及早重新評估，改用併用注射治療。',ref:'ADA 2026 Rec 9.26'},
 {level:'高階',q:'第 2 型糖尿病合併 CKD，eGFR 22、UACR 800，其餘條件都符合。SGLT2 抑制劑如何判斷？',options:['臨床與健保 2.16 都符合','臨床不建議，健保 2.16 符合','臨床與健保 2.16 都不符合','臨床可評估，健保 2.16 不符合'],ans:3,why:'ADA 以 eGFR ≥20 為起始界線，健保 2.16 要求 25–60。臨床適合不等於健保符合。',ref:'ADA 2026 Rec 11.7a；健保 2.16',engine:{fn:'nhi',key:'ckd',values:{...yes('program','ras','exclusion','one','product'),claimEgfr:22,claimUacr:800},expect:'fail'}},
 {level:'高階',q:'GLP-1 RA 一般路徑，申請時 HbA1c 恰為 8.5%，其他條件都符合。本工具如何處理？',options:['直接判定符合','標為邊界，需人工核對','直接判定不符合','自動改走心血管路徑'],ans:1,why:'原文為「仍高於 8.5% 以上」，文意未明，所以工具不替人決定。',ref:'健保 5.1.3.2',engine:{fn:'nhi',key:'glp',values:{...yes('t2','combo','noCombo','product'),claimA1c:8.5},expect:'manual'}},
 {level:'高階',q:'曾有心肌梗塞，已用最大耐受 metformin，HbA1c 7.6%。想申請 liraglutide，應走哪條？',options:['重大心血管事件路徑，無 8.5% 門檻','一般路徑，等 HbA1c 超過 8.5%','一般路徑，先累積 6 個月前置治療','健保沒有 HbA1c <8.5% 的路徑'],ans:0,why:'5.1.3.2 第 3、4 款不要求 6 個月與 8.5%，但不得併用 DPP-4 或 SGLT2。',ref:'健保 5.1.3.2 第 3、4 款',engine:{fn:'nhi',key:'glpCv',values:glpCv,expect:'pass'}},
 {level:'高階',q:'第 2 型糖尿病合併有症狀心衰竭，LVEF 50%。SGLT2 抑制劑的判斷何者正確？',options:['指引與健保 2.16 都不支持','指引與健保 2.16 都支持','指引建議，但不在健保 2.16 路徑','四捨五入成 49% 即符合健保'],ans:2,why:'ADA 建議用於 HFrEF 與 HFpEF；健保 2.16 只列 LVEF ≤40% 或 41–49%。',ref:'ADA 2026 Rec 9.8；健保 2.16',engine:{fn:'nhi',key:'hf',values:{...yes('nyha','echo','hftherapy','hfSpecial','one','product'),ef:50},expect:'fail'}},
 {level:'高階',q:'用 SGLT2 抑制劑的第 2 型患者，嘔吐、呼吸深快，血糖 170 mg/dL。何者正確？',options:['血糖 <200，可排除 DKA','多喝水並繼續用藥觀察','加開 metformin，隔日回診','立即驗血酮與酸鹼，並停藥'],ans:3,why:'已有糖尿病史時，DKA 準則不要求血糖 ≥200 mg/dL，血糖正常也可能是 DKA。',ref:'ADA 2026 Table 16.1',engine:{fn:'diagnose',input:{kind:'t2',alarm:true,random:170},expect:'emergency'}},
 {level:'高階',q:'80 歲，有 CKD、高血壓與跌倒史，輕中度認知障礙。合理的 HbA1c 目標是？',options:['<8.0%，並以避免低血糖為優先','<6.5%，以減少併發症為優先','<7.0%，與一般成人相同','不再監測，所有藥物都停'],ans:0,why:'屬複雜／中等健康狀態。只有極複雜或健康不佳者，才不依賴 HbA1c。',ref:'ADA 2026 Table 13.2、Rec 13.7b'},
 {level:'高階',q:'維持性透析的第 2 型糖尿病患者，要降低心血管風險。哪個選擇較合適？',options:['Metformin，並定期監測血中乳酸濃度','新啟用 SGLT2 抑制劑','評估非腎清除的 GLP-1 類藥物','以 SU 為優先'],ans:2,why:'透析者可起始或繼續非腎清除的 GLP-1 類藥物；台灣個別仿單仍要核對。',ref:'ADA 2026 Rec 9.11、11.11b',engine:{fn:'treatment',input:{age:60,kind:'t2',reviewed:true,dialysis:true},card:'透析：個別化專科選藥',match:'GLP-1'}},
 {level:'高階',q:'開始 SGLT2 抑制劑並調高 ACEI 後，肌酸酐上升 20%，沒有容量不足。下一步？',options:['立刻停用這兩種藥，並轉介腎臟科','繼續用藥並監測','只停 ACEI','兩種都換成 SU'],ans:1,why:'≤30% 的上升且無容量不足時應繼續；這是血流動力學變化，不要與 AKI 混淆。',ref:'ADA 2026 Rec 11.6d、第 11 章'}
];

export const MAPS=[
 {id:'dx',title:'診斷與分流',root:'疑似高血糖',tool:'diagnosis',refs:'ADA 2026 Table 2.1–2.3、Rec 2.1–2.5、2.10、6.3；Table 16.1',branches:[
  {title:'① 先排除危急',tone:'danger',leaves:['意識改變、持續嘔吐、深快呼吸、明顯脫水','血糖 ≥600 mg/dL','血糖 <70 mg/dL：先處理低血糖','SGLT2 使用者：血糖正常也可能 DKA']},
  {title:'② 特殊族群分流',tone:'warn',leaves:['孕期：改走孕期標準','<18 歲：兒少專科流程','已確診：治療後數值下降不取消診斷']},
  {title:'③ 診斷閾值',tone:'ok',leaves:['HbA1c ≥6.5%','FPG ≥126 mg/dL','OGTT 2 小時 ≥200 mg/dL','隨機 ≥200 mg/dL + 典型症狀或危象']},
  {title:'④ 確認規則',tone:'ok',leaves:['兩種不同檢驗同時達標','同一檢驗兩次達標','結果不一致：重複超標的那項','隨機血糖無症狀：不能單獨確診']},
  {title:'⑤ HbA1c 不可靠時',tone:'warn',leaves:['ESA、貧血、輸血、失血、溶血','透析、腎衰竭、肝硬化、HIV','部分血紅素變異、G6PD 缺乏','改用血漿葡萄糖診斷']},
  {title:'⑥ 糖尿病前期',tone:'neutral',leaves:['HbA1c 5.7–6.4%','FPG 100–125 mg/dL','OGTT 2 小時 140–199 mg/dL','生活型態介入、每年評估']},
  {title:'⑦ 確認類型',tone:'neutral',leaves:['年輕發病、體重下降、DKA：驗抗體','先驗 GAD，再驗 IA-2／ZnT8','C-peptide：僅用於已打胰島素者','ICI 引起的高血糖：評估立即胰島素']}
 ]},
 {id:'tx',title:'成人第 2 型治療',root:'第 2 型糖尿病',tool:'therapy',refs:'ADA 2026 Rec 6.3–6.5、9.5–9.28、9.39、11.6–11.11、13.7；Table 13.2',branches:[
  {title:'① 是否需要胰島素',tone:'warn',leaves:['症狀、分解代謝徵象','HbA1c >10% 或血糖 ≥300 mg/dL','先排除危象與胰島素缺乏']},
  {title:'② 器官保護（不看 HbA1c）',tone:'ok',leaves:['ASCVD 或高風險：GLP-1 RA 及／或 SGLT2','心衰竭：SGLT2','HFpEF + 肥胖：雙重 GIP/GLP-1 或 GLP-1 RA','CKD：SGLT2 或具實證 GLP-1 RA','MASLD／MASH：GLP-1 類，或 pioglitazone']},
  {title:'③ 腎功能界線',tone:'warn',leaves:['Metformin：<45 不新啟用，<30 禁用','SGLT2：≥20 起始；<45 降糖變弱','<20 未透析：已用者可繼續','<30：GLP-1 RA 優先','透析：非腎清除 GLP-1 類','Finerenone：eGFR ≥25，1 個月驗血鉀']},
  {title:'④ 個別化目標',tone:'neutral',leaves:['多數成人 <7%，TIR >70%','低風險者可 <6.5%','複雜健康狀態 <8.0%','極複雜：不依賴 HbA1c']},
  {title:'⑤ 強化與胰島素',tone:'neutral',leaves:['未達標不要拖延調整','GLP-1 類優先於胰島素','基礎胰島素 0.1–0.2 U/kg/日 起算','注意 overbasalization','併用 GLP-1 類，並重評胰島素劑量']},
  {title:'⑥ 安全',tone:'danger',leaves:['DPP-4 不與 GLP-1 類併用','新藥上手：回顧 SU／胰島素劑量','Level 2、3 低血糖：重訂治療計畫','胰島素或高風險者開 glucagon','SGLT2：急病暫停，術前 3–4 天停']}
 ]},
 {id:'nhi',title:'台灣健保路徑',root:'健保核對',tool:'coverage',refs:'健保署藥品給付規定 115.10.22 文件：5.1（PDF 83–84 頁）、2.16（48 頁）。申報前請核對最新公告。',branches:[
  {title:'GLP-1 RA｜一般 5.1.3.2',tone:'ok',leaves:['前置治療合併至少 6 個月','HbA1c 高於 8.5%（恰 8.5% 人工核對）','不併用 DPP-4、SGLT2','BMI 不是給付門檻']},
  {title:'GLP-1 RA｜心血管事件',tone:'ok',leaves:['曾有條文列舉的重大事件','最大耐受 metformin 仍未理想','無 8.5%／6 個月門檻','不含 lixisenatide']},
  {title:'Soliqua 5.1.3.3',tone:'neutral',leaves:['成年人，合併治療至少 6 個月','HbA1c 高於 8.0%','前置 insulin 每日 <60 U']},
  {title:'SGLT2 + DPP-4 複方 5.1.6–8',tone:'neutral',leaves:['對應前置單方至少 6 個月','HbA1c >7.5%','每日最多 1 粒']},
  {title:'SGLT2｜CKD 2.16',tone:'warn',leaves:['eGFR 25–60、UACR 200–5000（含界線）','ACEI／ARB 穩定至少 4 週','參加初期 CKD 或 Pre-ESRD 方案','排除第 1 型、多囊腎、狼瘡腎等','用藥後 eGFR <15 停藥']},
  {title:'SGLT2｜心衰竭 2.16',tone:'warn',leaves:['LVEF ≤40% 或 41–49%','NYHA II–IV 仍有症狀','一年內心功能檢查','ACEI/ARB + β-blocker 至少 4 週']},
  {title:'未確認',tone:'danger',leaves:['Tirzepatide：逐品項查代碼與公告','不可套用既有 GLP-1 條款']}
 ]}
];
