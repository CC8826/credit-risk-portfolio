"""Build the MR D.I.Y. credit analysis workbook from its published 2025 figures."""
from styles import *
from paths import OUT
from openpyxl import Workbook
from openpyxl.chart import BarChart,Reference
from openpyxl.formatting.rule import CellIsRule
from openpyxl.worksheet.properties import PageSetupProperties as PS
wb=Workbook();M=wb.active;M.title='Credit memo';Fi=wb.create_sheet('Financials');R=wb.create_sheet('Ratios');S=wb.create_sheet('Stress test');N=wb.create_sheet('Notes')
title(Fi,'MR D.I.Y. Group (M) Berhad: financials',"RM'000, years ended 31 December. Source: fourth quarter 2025 report to Bursa Malaysia, 24 February 2026 (unaudited).",[50,15,15,12])
r=4;A={}
def tab(t,rows):
    global r
    sec(Fi,r,t);r+=1;head(Fi,r,["RM'000",'2025','2024','Change']);r+=1
    for k,l,a,b in rows:
        A[k]=r;f=isinstance(a,str)
        if f: a,b=[('='+__import__('re').sub(r'\{(\w+)\}',lambda m:f'{c}{A[m[1]]}',a)) for c in 'BC']
        put(Fi,r,1,l,bold=f)
        for c,v in((2,a),(3,b)):put(Fi,r,c,v,'#,##0;(#,##0);-','f' if f else 'in',bold=f)
        put(Fi,r,4,f'=IF(C{r}=0,0,B{r}/C{r}-1)','0.0%;(0.0%);-');r+=1
    r+=1
tab('Income statement',[('rev','Revenue',4953957,4651416),('cos','Cost of sales',-2599751,-2518770),('gp','Gross profit','{rev}+{cos}',0),('oi','Other operating income',40722,42621),('adm','Administrative expenses',-230272,-210790),('oe','Other operating expenses',-1242831,-1128986),
('ebit','Operating profit (EBIT)','SUM({gp},{oi},{adm},{oe})',0),('int','Interest expense',-76591,-78735),('as','Share of associates',3575,6371),('pbt','Profit before tax','{ebit}+{int}+{as}',0),('tax','Tax',-216115,-194190),('pat','Profit after tax','{pbt}+{tax}',0),
('dep','Depreciation: property and equipment',117634,104758),('dro','Depreciation: leased stores',242471,224742),('am','Amortisation',3134,2808),('ebitda','EBITDA','{ebit}+{dep}+{dro}+{am}',0)])
tab('Balance sheet',[('ppe','Property, plant and equipment',893087,881728),('rou','Right-of-use assets (leased stores)',1326017,1314867),('onc','Other non-current assets',135891,90513),('inv','Inventories',1179025,1082449),('rec','Trade and other receivables',151730,148471),('ota','Current tax assets',10252,7971),('cash','Cash and bank balances',225206,275951),
('ta','Total assets','SUM({ppe},{rou},{onc},{inv},{rec},{ota},{cash})',0),('bnc','Borrowings, long term',9841,10930),('lnc','Lease liabilities, long term',1192071,1187105),('onl','Other long-term liabilities',30296,31125),('pay','Trade and other payables',250027,218688),('bc','Borrowings, short term',94511,128198),('lc','Lease liabilities, short term',249541,230661),('ocl','Other current liabilities',78378,57708),
('tl','Total liabilities','SUM({bnc},{lnc},{onl},{pay},{bc},{lc},{ocl})',0),('eq','Total equity',2016543,1937535),('chk','Check: assets less liabilities and equity (should be zero)','{ta}-{tl}-{eq}',0)])
tab('Cash flow',[('cfo','Net cash from operations',977931,934932),('cap','Capital spending, including software',-123964,-149466),('lp','Lease principal paid',-225023,-203659),('li','Lease interest paid',-70716,-66349),('bi','Borrowing interest paid',-4573,-10896),('fcf','Free cash after leases and interest','SUM({cfo},{cap},{lp},{li},{bi})',0),('div','Dividends paid',-568310,-397031),('sur','Left after dividends','{fcf}+{div}',0)])
Fi.freeze_panes='B4'
title(R,'Ratios and internal rating','Benchmarks are my own rules of thumb for a retailer, not a rating agency method.',[44,12,12,16,16,10,10,46])
head(R,4,['Ratio','2025','2024','Weak if','Strong if','Score 2025','Weight','What it tells a lender']);R.row_dimensions[4].height=30
z=lambda s,c:'='+__import__('re').sub(r'\{(\w+)\}',lambda m:f'Financials!{c}{A[m[1]]}',s)
rat=[('Gross margin','{gp}/{rev}','0.0%',.25,.40,.10,'Pricing power and buffer against cost shocks'),('EBITDA margin','{ebitda}/{rev}','0.0%',.08,.18,.10,'Cash profit before financing and tax'),
('Interest cover (EBIT ÷ interest)','{ebit}/-{int}','0.0x',2,6,.15,'How many times profit covers interest, including lease interest'),
('Fixed-charge cover','({ebitda})/-({int}+{lp})','0.0x',1.5,3.5,.20,'Cover for interest plus lease principal, the true fixed bill'),
('Lease-adjusted net debt ÷ EBITDA','({bnc}+{lnc}+{bc}+{lc}-{cash})/{ebitda}','0.0x',4,1.5,.20,'Years of EBITDA to clear debt and leases'),
('Net bank debt ÷ equity','({bnc}+{bc}-{cash})/{eq}','0.0%',1,.2,.05,'Below zero means more cash than bank debt'),
('Current ratio','({inv}+{rec}+{ota}+{cash})/({pay}+{bc}+{lc}+{ocl})','0.0x',1,2,.05,'Short-term assets against short-term bills'),
('Quick ratio (no inventory)','({rec}+{ota}+{cash})/({pay}+{bc}+{lc}+{ocl})','0.0x',.5,1,.05,'The same, if stock could not be sold'),
('Days of stock','{inv}/-{cos}*365','0',240,90,.05,'Stock tied up; high means slow sales or wide range'),
('Free cash ÷ dividends paid','{fcf}/-{div}','0.0x',.8,1.5,.05,'Below 1.0x, dividends are using up cash')]
for i,(l,f,m,w,s,wt,x) in enumerate(rat,5):
    put(R,i,1,l);m2=m if m!='0.0x' else '0.0"x"'
    if 'dividends' in l or l in('Current ratio','Quick ratio (no inventory)'):m2='0.00"x"'
    put(R,i,2,z(f,'B'),m2,'x');put(R,i,3,z(f,'C'),m2,'x');put(R,i,4,w,m2,'in');put(R,i,5,s,m2,'in')
    put(R,i,6,f'=ROUND(MAX(0,MIN(1,(B{i}-D{i})/(E{i}-D{i})))*10,1)','0.0');put(R,i,7,wt,'0%','in');put(R,i,8,x,kind='note')
put(R,15,1,'Weighted score out of 10',bold=True);put(R,15,6,'=SUMPRODUCT(F5:F14,G5:G14)','0.0',bold=True);put(R,15,7,'=SUM(G5:G14)','0%')
put(R,16,1,'Internal rating',bold=True);put(R,16,6,'=IF(F15>=8,"Strong",IF(F15>=6,"Good",IF(F15>=4,"Fair","Weak")))',bold=True)
title(S,'Stress test','How bad must trading get before fixed charges are not covered? Change the yellow cells.',[46,16,16,16,16])
head(S,4,['Assumption','Base','Mild','Severe','Your own'])
asm=[('Revenue change',0,-.10,-.20,-.15,'0%'),('Gross margin change (percentage points)',0,-.02,-.05,-.03,'0.0%'),('Share of running costs that fall with sales',.3,.3,.3,.3,'0%'),('New term loan (RM\'000)',200000,200000,200000,200000,'#,##0'),('Loan interest rate',.05,.055,.065,.06,'0.0%'),('Loan term (years)',5,5,5,5,'0')]
for i,q in enumerate(asm,5):
    put(S,i,1,q[0])
    for c in range(1,5):
        x=put(S,i,c+1,q[c],q[5],'in');
        if c==4:yellow(x)
head(S,12,["RM'000",'Base','Mild','Severe','Your own'])
fz=lambda k:f'Financials!$B${A[k]}'
out=[('Revenue',f'={fz("rev")}*(1+@5)','#,##0'),('Gross profit',f'=@13*({fz("gp")}/{fz("rev")}+@6)','#,##0'),
('Cash running costs, net of other income',f'=-({fz("oi")}+{fz("adm")}+{fz("oe")}+{fz("dep")}+{fz("dro")}+{fz("am")})*(1+@5*@7)','#,##0'),('EBITDA','=@14-@15','#,##0;(#,##0)'),
('Existing interest and lease principal',f'=-({fz("int")}+{fz("lp")})','#,##0'),('Yearly payment on the new loan','=-PMT(@9,@10,@8)','#,##0'),('Fixed-charge cover, with the new loan','=@16/(@17+@18)','0.00"x"'),('Verdict','=IF(@19>=1.5,"Comfortable",IF(@19>=1.1,"Tight","Not covered"))',None)]
for i,(l,f,m) in enumerate(out,13):
    put(S,i,1,l,bold=i in(16,19,20))
    for c in 'BCDE':put(S,i,'ABCDE'.index(c)+1,f.replace('@',c),m,bold=i in(16,19,20),al='right')
S.conditional_formatting.add('B20:E20',CellIsRule(operator='equal',formula=['"Not covered"'],font=Font(color='B42318',bold=True)))
S['A22']='Same margin: revenue fall at which cover drops to 1.0x';S['A22'].font=F()
put(S,22,2,f'=-(B16-B17-B18)/({fz("gp")}-B15*B7)','0.0%',bold=True)
ch=BarChart();ch.type='col';ch.title='Fixed-charge cover (times)';ch.add_data(Reference(S,min_col=2,max_col=5,min_row=19,max_row=19),from_rows=True,titles_from_data=False);ch.set_categories(Reference(S,min_col=2,max_col=5,min_row=12,max_row=12));ch.series[0].graphicalProperties.solidFill=ORG;ch.gapWidth=60;ch.height=7;ch.width=16;fixchart(ch);S.add_chart(ch,'A25')
title(M,'Credit memo: MR D.I.Y. Group (M) Berhad','Practice analysis from public accounts. The RM200 million loan is hypothetical. Not investment advice.',[30,100])
q=lambda c,f:f'TEXT({c},"{f}")'
RR=lambda i,f='0.0',c='B':q(f'Ratios!{c}{i}',f)
rows=[('Request (hypothetical)',"=\"RM\"&TEXT('Stress test'!B8/1000,\"0\")&\" million, \"&'Stress test'!B10&\"-year term loan, for new stores and stock.\""),
('Recommendation','="Support, on conditions. Internal rating: "&Ratios!F16&" ("&TEXT(Ratios!F15,"0.0")&" out of 10)."'),
('Business','Home-improvement and general-goods retail chain in Malaysia, listed on Bursa Malaysia. Stores are mostly leased, so leases are the biggest fixed commitment.'),
('Profit',f'="Revenue grew "&{q("Financials!D%d"%A["rev"],"0.0%")}&" and profit after tax grew "&{q("Financials!D%d"%A["pat"],"0.0%")}&". Gross margin rose from "&{RR(5,"0.0%","C")}&" to "&{RR(5,"0.0%")}&"."'),
('Repayment ability',f'="EBITDA covers interest plus lease principal "&{RR(8)}&" times. With the new loan it covers "&TEXT(\'Stress test\'!B19,"0.0")&" times, and "&TEXT(\'Stress test\'!D19,"0.0")&" times in the severe case."'),
('Debt',f'="Bank debt is small: the group holds more cash than bank borrowings. Including leases, net debt is "&{RR(9)}&" times EBITDA."'),
('Main concern: dividends',f'="Free cash after leases and interest was RM"&TEXT(Financials!B{A["fcf"]}/1000,"0")&" million, but dividends paid were RM"&TEXT(-Financials!B{A["div"]}/1000,"0")&" million. Cash fell from RM"&TEXT(Financials!C{A["cash"]}/1000,"0")&" million to RM"&TEXT(Financials!B{A["cash"]}/1000,"0")&" million."'),
('Second concern: stock',f'="Stock rose "&{q("Financials!D%d"%A["inv"],"0.0%")}&", faster than revenue, and equals "&{RR(13,"0")}&" days of sales at cost. Without stock, the quick ratio is only "&{RR(12,"0.00")}&"."'),
('Conditions I would ask for','1. Fixed-charge cover of at least 2.0 times, tested every six months.\n2. No dividend above free cash flow if cover falls under 2.5 times.\n3. Quarterly stock ageing report.'),
('What I would check next','Stock older than 12 months, lease expiry dates, supplier concentration, exposure to the yuan and US dollar, and the audited accounts.')]
notes(M,rows)
for i in range(4,14):M.row_dimensions[i].height=58 if i==12 else 32
M['B5'].font=F(size=12,bold=True,color=ORG)
title(N,'Notes','')
notes(N,[('Source','MR D.I.Y. Group (M) Berhad, interim report for the quarter and year ended 31 December 2025, filed with Bursa Malaysia on 24 February 2026.\nhttps://newsfile.futunn.com/public/NN-PersistNoticeAttachment/7781/20260224/MYX/MYX_3637391_236722.pdf'),
('Unaudited','The audited 2025 annual report shows bank borrowings split slightly differently (RM10.3 million long term and RM94.1 million short term). The total is the same.'),
('Grouped lines','Other non-current assets = intangibles + associates + deferred tax. Other long-term liabilities = restoration provision + deferred tax. Other current liabilities = restoration provision + tax payable.'),
('My assumptions','The loan, its rate and term, the stress cases, the share of costs that fall with sales, the ratio benchmarks, weights and rating bands are all mine.'),
('Colours','Blue = typed-in number. Black = formula. Green = link to another tab. Yellow = change me.')])
for w in wb:w.page_setup.orientation='landscape';w.page_setup.fitToWidth=1;w.page_setup.fitToHeight=0;w.sheet_properties.pageSetUpPr=PS(fitToPage=True)
wb.save(OUT/'MR_DIY_Credit_Analysis.xlsx')
