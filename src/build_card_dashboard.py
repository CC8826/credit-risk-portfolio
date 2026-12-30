"""Build the card portfolio dashboard workbook and the Power BI file."""
import pandas as pd,numpy as np,json
from styles import *
from paths import RAW,TMP,OUT,ROOT
from openpyxl import Workbook
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import ColorScaleRule
from openpyxl.chart import BarChart,Reference
d=pd.read_csv(RAW/'cards.csv')
P=['PAY_6','PAY_5','PAY_4','PAY_3','PAY_2','PAY_0'];M=['Apr','May','Jun','Jul','Aug','Sep']
d[P]=d[P].fillna(-1).astype(int)
d['Education']=d.EDUCATION.map({'B':'Graduate school','C':'University','D':'High school'}).fillna('Other / unknown')
d['y']=d['default.payment.next.month']
D=d[['ID','LIMIT_BAL','Education','AGE']+P+['BILL_AMT1','y']].copy()
D.columns=['Account','Credit limit','Education','Age']+[m+' status' for m in M]+['Sep balance','Defaulted in Oct']
D.to_csv(ROOT/'data'/'Card_Accounts_for_Power_BI.csv',index=False)
n=len(D);last=n+4
wb=Workbook();B=wb.active;B.title='Dashboard';R=wb.create_sheet('Roll rates');W=wb.create_sheet('Warning rules');T=wb.create_sheet('Data');N=wb.create_sheet('Notes')
title(T,'Card accounts','30,000 accounts, April to September 2005, NT$. Status: 0 or less = up to date, 1 or more = months late.',[10,13,18,8]+[10]*6+[13,13,12])
head(T,4,list(D.columns)+['Utilisation']);f0=Font(name='Arial',size=9)
for i,q in enumerate(D.itertuples(index=False),5):
    for j,v in enumerate(q,1):
        if v!=v:v=None
        elif hasattr(v,'item'):v=v.item()
        c=T.cell(i,j,v);c.font=f0
        if j in(2,11):c.number_format='#,##0'
    c=T.cell(i,13,f'=IF(K{i}="","",K{i}/B{i})');c.font=f0;c.number_format='0%'
T.freeze_panes='B5';T.auto_filter.ref=f'A4:M{last}'
g=lambda c:f'Data!${c}$5:${c}${last}'
FIL=f'{g("C")},Dashboard!$B$5,{g("B")},">="&Dashboard!$H$5,{g("B")},"<="&Dashboard!$I$5'
CF=lambda *a:'COUNTIFS('+','.join([FIL,*a])+')'
title(B,'Card portfolio risk dashboard','30,000 real card accounts, September 2005 position, amounts in NT$. Pick a segment in the yellow cells.',[26,17,15,15,15,15,3,12,12])
put(B,4,1,'Education',bold=True);put(B,4,2,'All');yellow(B['B4']);put(B,4,4,'Credit limit',bold=True);put(B,4,5,'All');yellow(B['E4'])
bandsL=[('All',0,9e9),('50,000 or less',0,50000),('50,001 to 100,000',50001,100000),('100,001 to 200,000',100001,200000),('200,001 to 300,000',200001,300000),('Over 300,000',300001,9e9)]
eds=['All','Graduate school','University','High school','Other / unknown']
dv=DataValidation(type='list',formula1='"'+','.join(eds)+'"');B.add_data_validation(dv);dv.add('B4')
dv=DataValidation(type='list',formula1="'Warning rules'!$H$6:$H$11");B.add_data_validation(dv);dv.add('E4')
B['A5']='Filter code';B['B5']='=IF(B4="All","*",B4)';B['H5']="=INDEX('Warning rules'!I6:I11,MATCH(E4,'Warning rules'!H6:H11,0))";B['I5']="=INDEX('Warning rules'!J6:J11,MATCH(E4,'Warning rules'!H6:H11,0))"
B.row_dimensions[5].hidden=True
k=[('Accounts','='+CF(),'#,##0'),('Balance owed',f'=SUMIFS({g("K")},{FIL})','#,##0,,"m"'),('Utilisation',f'=B8/SUMIFS({g("B")},{FIL})','0.0%'),('Late now','='+CF(g("J"),'">0"')+'/A8','0.0%'),('3+ months late','='+CF(g("J"),'">2"')+'/A8','0.0%'),('Defaulted next month','='+CF(g("L"),'1')+'/A8','0.0%')]
for j,(t,f,m) in enumerate(k,1):
    c=B.cell(7,j,t);c.font=F(color=GREY,size=9);x=B.cell(8,j,f);x.font=F(size=18,bold=True,color=ORG if j==6 else INK);x.number_format=m;x.alignment=Alignment(horizontal='left');B.row_dimensions[8].height=30
    for q in(7,8):B.cell(q,j).fill=fill('F2F4F6')
sec(B,10,'Late accounts by month');head(B,11,['Month','1 to 2 months late','3+ months late','Total late'])
for i,(m,c) in enumerate(zip(M,'EFGHIJ'),12):
    put(B,i,1,m+' 2005');put(B,i,2,'='+CF(g(c),'">0"',g(c),'"<3"')+'/$A$8','0.0%');put(B,i,3,'='+CF(g(c),'">2"')+'/$A$8','0.0%');put(B,i,4,f'=B{i}+C{i}','0.0%')
def seg(r,t,h,rows):
    sec(B,r,t);head(B,r+1,[h,'Accounts','Defaulted','Default rate'])
    for i,(l,cond) in enumerate(rows,r+2):
        put(B,i,1,l);put(B,i,2,'='+CF(*cond),'#,##0');put(B,i,3,'='+CF(*cond,g('L'),'1'),'#,##0');put(B,i,4,f'=IF(B{i}=0,0,C{i}/B{i})','0.0%',bold=True)
seg(20,'Default rate by September status','Status',[('Up to date',(g('J'),'"<=0"')),('1 month late',(g('J'),'1')),('2 months late',(g('J'),'2')),('3+ months late',(g('J'),'">2"'))])
seg(28,'Default rate by credit limit','Limit (NT$)',[(l,(g('B'),f'">={a}"',g('B'),f'"<={int(b)}"')) for l,a,b in bandsL[1:]])
seg(37,'Default rate by utilisation','Balance ÷ limit',[('Zero or in credit',(g('M'),'"<=0"'))]+[(f'Up to {int(b*100)}%' if a==0 else f'{int(a*100)}% to {int(b*100)}%',(g('M'),f'">{a}"',g('M'),f'"<={b}"')) for a,b in((0,.3),(.3,.6),(.6,.9))]+[('Over 90%',(g('M'),'">0.9"'))])
seg(46,'Default rate by age','Age',[(l,(g('D'),f'">={a}"',g('D'),f'"<={b}"')) for l,a,b in(('21 to 25',0,25),('26 to 30',26,30),('31 to 40',31,40),('41 to 50',41,50),('Over 50',51,120))])
def bar(t,r1,r2,cols,anc,colr,stack=False):
    ch=BarChart();ch.type='col';ch.title=t;ch.add_data(Reference(B,min_col=cols[0],max_col=cols[1],min_row=r1,max_row=r2),titles_from_data=True);ch.set_categories(Reference(B,min_col=1,min_row=r1+1,max_row=r2))
    if stack:ch.grouping='stacked';ch.overlap=100
    for s,c in zip(ch.series,colr):s.graphicalProperties.solidFill=c
    ch.gapWidth=55;ch.height=6.6;ch.width=17;ch.y_axis.number_format='0%';ch.y_axis.scaling.min=0;fixchart(ch,leg=stack);B.add_chart(ch,anc)
bar('Late accounts by month',11,17,(2,3),'H4',['F0A27A',ORG],True);bar('Default rate by status',21,25,(4,4),'H18',[ORG]);bar('Default rate by credit limit',29,34,(4,4),'H32',[ORG]);bar('Default rate by utilisation',38,43,(4,4),'H46',[ORG])
# roll
title(R,'Roll rates','Where accounts move from one month to the next. Average of five monthly moves, April to September. Follows the dashboard filters.',[26,16,18,16,14])
b=[('Up to date','"<=0"',None),('1 to 2 months late','">0"','"<3"'),('3+ months late','">2"',None)]
cc=lambda c,x:[g(c),x[1]]+([g(c),x[2]] if x[2] else [])
head(R,4,['From, this month','To: up to date','To: 1 to 2 months','To: 3+ months','Account-months'])
prs=list(zip('EFGHI','FGHIJ'))
for i,x in enumerate(b,5):
    put(R,i,1,x[0])
    for j,z in enumerate(b,2):put(R,i,j,'=IF($E%d=0,0,('%i+'+'.join(CF(*cc(p,x),*cc(q,z)) for p,q in prs)+f')/$E{i})','0.0%')
    put(R,i,5,'='+'+'.join(CF(*cc(p,x)) for p,q in prs),'#,##0')
R.conditional_formatting.add('B5:D7',ColorScaleRule(start_type='num',start_value=0,start_color='FFFFFF',end_type='num',end_value=1,end_color='F0A27A'))
sec(R,10,'Share of up-to-date accounts that became late, by month');head(R,11,['Move','Rate'])
for i,((p,q),l) in enumerate(zip(prs,['Apr to May','May to Jun','Jun to Jul','Jul to Aug','Aug to Sep']),12):put(R,i,1,l);put(R,i,2,'='+CF(g(p),'"<=0"',g(q),'">0"')+'/'+CF(g(p),'"<=0"'),'0.0%')
R['A19']='Data quirk: before September the file records almost no accounts as exactly 1 month late. They jump from 0 to 2. So 1 and 2 are grouped here, and part';R['A20']='of the August to September rise is likely a recording change, not only worse behaviour.'
for q in(19,20):R.cell(q,1).font=F(color=GREY)
# warning
title(W,'Early-warning rules','Which simple rule finds next month\'s defaulters while they are still up to date? Whole portfolio.',[52,13,13,13,15,17,3,20,12,14])
head(W,5,['Rule (accounts up to date in September)','Accounts','Defaulted','Default rate','Times average','Share of defaults found'])
W.row_dimensions[5].height=30
rs=[('All up-to-date accounts',()),('Was late at any point, April to August',None),('Late in August, caught up in September',(g('I'),'">0"')),('Utilisation above 90%',(g('M'),'">0.9"')),('Credit limit 50,000 or less',(g('B'),'"<=50000"')),('Limit 50,000 or less and utilisation above 90%',(g('B'),'"<=50000"',g('M'),'">0.9"'))]
for i,(l,c) in enumerate(rs,6):
    put(W,i,1,l)
    if c is None:
        ne=','.join(f'{g(z)},"<=0"' for z in 'EFGHI');base=f'{g("J")},"<=0"'
        put(W,i,2,f'=B6-COUNTIFS({base},{ne})','#,##0');put(W,i,3,f'=C6-COUNTIFS({base},{ne},{g("L")},1)','#,##0')
    else:
        z=','.join([g('J'),'"<=0"',*c]);put(W,i,2,f'=COUNTIFS({z})','#,##0');put(W,i,3,f'=COUNTIFS({z},{g("L")},1)','#,##0')
    put(W,i,4,f'=C{i}/B{i}','0.0%',bold=True);put(W,i,5,f'=D{i}/D$6','0.0x');put(W,i,6,f'=C{i}/C$6','0.0%')
head(W,5,['Limit filter list','From','To'],8)
for i,(l,a,z) in enumerate(bandsL,6):put(W,i,8,l);put(W,i,9,a,'#,##0','in');put(W,i,10,z,'#,##0','in')
title(N,'Notes','')
notes(N,[('Data','"Default of Credit Card Clients" by I-Cheng Yeh, UCI Machine Learning Repository, licence CC BY 4.0. 30,000 card accounts at a Taiwan bank, April to September 2005, with a flag for default in October. Taken from the copy in the R package creditmodel.'),
('Fixes to that copy','The copy stores status -1 (paid in full) as blank, so blanks were set back to -1. It also adds an application date that is not in the UCI original, so that column was dropped. Between 16 and 25 accounts have no balance in a given month; those are left blank.'),
('Left out on purpose','Gender and marital status. They should not drive credit decisions. Age and education are shown for monitoring only.'),
('Late','Status is the number of months the payment is late. 0 or below counts as up to date.'),
('Limits','One bank, one country, 2005. The patterns are useful for method, not as a benchmark for Malaysia today. There are no write-offs or recoveries in the file.'),
('Colours','Yellow = change me. Blue = typed-in number. Black = formula.')])
from openpyxl.worksheet.properties import PageSetupProperties as PS
for w in wb:w.page_setup.orientation='landscape';w.page_setup.fitToWidth=1;w.page_setup.fitToHeight=0;w.sheet_properties.pageSetUpPr=PS(fitToPage=True)
wb.save(OUT/'Card_Portfolio_Risk_Dashboard.xlsx')
# web cube
d['lb']=pd.cut(d.LIMIT_BAL,[0,50000,100000,200000,300000,9e9],labels=False);d['u']=d.BILL_AMT1/d.LIMIT_BAL
d['ub']=np.select([d.u<=0,d.u<=.3,d.u<=.6,d.u<=.9,d.u>.9],[0,1,2,3,4],-1);d['ab']=pd.cut(d.AGE,[0,25,30,40,50,120],labels=False)
d['st']=d.PAY_0.clip(0,3)
bk=lambda s:np.select([s<=0,s<3],[0,1],2)
cube=[]
for (e,l),q in d.groupby([d.Education.map({v:i for i,v in enumerate(eds[1:])}),'lb']):
    t=lambda c,k:[[int((q[c]==i).sum()),int(q.y[q[c]==i].sum())] for i in range(k)]
    roll=[[0]*3 for _ in range(3)]
    for p,z in zip(P,P[1:]):
        for a,b_ in zip(bk(q[p]),bk(q[z])):roll[a][b_]+=1
    cube.append(dict(e=int(e),l=int(l),n=len(q),lim=int(q.LIMIT_BAL.sum()),bal=int(q.BILL_AMT1.sum()),y=int(q.y.sum()),late=[[int((bk(q[p])==1).sum()),int((bk(q[p])==2).sum())] for p in P],st=t('st',4),ub=t('ub',5),ab=t('ab',5),roll=roll))
json.dump(cube,open(TMP/'cube.json','w'))
