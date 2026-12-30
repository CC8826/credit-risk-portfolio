"""Fit the points scorecard and write the scorecard and loan assessor workbook."""
import pickle,numpy as np,pandas as pd,json
from styles import *
from paths import TMP,OUT
from openpyxl import Workbook
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule,FormulaRule
from openpyxl.chart import BarChart,LineChart,Reference
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score,roc_curve
d,tr,te,T,num,_,_,_=pickle.load(open(TMP/'model.pkl','rb'))
V=[('lti','Loan ÷ annual income'),('dti','Existing debt payments ÷ monthly income (%)'),('revol_util','Card balance ÷ card limit (%)'),
('longest_credit_length','Credit history (years)'),('emp','Employment length (years)'),('purpose_g','Loan purpose'),('home_g','Home status'),('term_g','Loan term')]
def key(s,c): return np.searchsorted(num[c],s[c].values,side='right') if c in num else s[c].values
X=lambda s:pd.DataFrame({c:pd.Series(key(s,c)).map(T[c].woe).values for c,_ in V})
m=LogisticRegression(C=1e6).fit(X(tr),tr.bad_loan); beta=m.coef_[0]; a=m.intercept_[0]
PDO,BS,BO=40,600,5
fac=PDO/np.log(2);off=BS-fac*np.log(BO)
pts={c:(-(beta[i]*T[c].woe+a/8)*fac+off/8).round() for i,(c,_) in enumerate(V)}
def score(s): return sum(pd.Series(key(s,c)).map(pts[c]).values for c,_ in V)
ts=score(te);y=te.bad_loan.values
fpr,tpr,_t=roc_curve(y,-ts);AUC=roc_auc_score(y,-ts);KS=(tpr-fpr).max();AUCtr=roc_auc_score(tr.bad_loan,-score(tr));AIR=roc_auc_score(y,te.int_rate)
print('scorecard AUC',AUC,'train',AUCtr,'KS',KS,'rate',AIR,'range',ts.min(),ts.max(),np.percentile(ts,[5,25,50,75,95]))
print({c:pts[c].to_dict() for c,_ in V},beta,a)
wb=Workbook()
A=wb.active;A.title='Assessor';P=wb.create_sheet('Policy');S=wb.create_sheet('Scorecard');W=wb.create_sheet('Validation');H=wb.create_sheet('Holdout sample');N=wb.create_sheet('Notes')
# Scorecard
title(S,'Credit scorecard','Weight-of-evidence logistic scorecard, trained on 114,655 finished loans. A higher score means lower risk.',[42,30,10,12,12,11,11,11,10])
S['A4']='Base score';S['B4']=BS;S['A5']='Good:bad odds at base score';S['B5']=BO;S['A6']='Points that double the odds';S['B6']=PDO
S['A7']='Factor';S['B7']='=B6/LN(2)';S['A8']='Offset';S['B8']='=B4-B7*LN(B5)';S['A9']='Model intercept';S['B9']=round(a,5)
for r in range(4,10):
    S.cell(r,1).font=F();S.cell(r,2).font=F(color='0000FF' if r not in(7,8) else INK);S.cell(r,2).number_format='0.00000' if r==9 else '0.00' if r in(7,8) else '0'
head(S,11,['Characteristic','Band','Lower bound','Good loans','Bad loans','Bad rate','WoE','Coefficient','Points'])
S.row_dimensions[11].height=28
r=12;rng={}
def bands(c):
    if c=='emp':return ['Not stated','Under 1 year','1 year or more']
    u=num[c];f={'lti':lambda x:f'{x:.0%}','dti':lambda x:f'{x}%','revol_util':lambda x:f'{x}%'}.get(c,lambda x:f'{x} yrs')
    return ['Below '+f(u[0])]+[f'{f(p)} to under {f(q)}' for p,q in zip(u,u[1:])]+[f(u[-1])+' or more']
tot=12+sum(len(T[c]) for c,_ in V);LB={}
for i,(c,n) in enumerate(V):
    st=r;t=T[c];lb=bands(c) if c in num else list(t.index)
    LB[c]=lb;lows=([-1 if c=='emp' else 0]+num[c]) if c in num else [None]*len(t)
    for j,(k,q) in enumerate(t.iterrows()):
        put(S,r,1,n);put(S,r,2,lb[j]);put(S,r,3,lows[j],kind='in');put(S,r,4,int(q.good),'#,##0','in');put(S,r,5,int(q['sum']),'#,##0','in')
        e=st+len(t)-1
        put(S,r,6,f'=E{r}/(D{r}+E{r})','0.0%');put(S,r,7,f'=LN((D{r}/SUM(D${st}:D${e}))/(E{r}/SUM(E${st}:E${e})))','0.000')
        put(S,r,8,round(beta[i],5),'0.000','in');put(S,r,9,f'=ROUND(-(H{r}*G{r}+$B$9/8)*$B$7+$B$8/8,0)','0',bold=True)
        r+=1
    rng[c]=(st,r-1)
S.freeze_panes='A12'
from openpyxl.formatting.rule import ColorScaleRule
S.conditional_formatting.add(f'F12:F{r-1}',ColorScaleRule(start_type='min',start_color='FFFFFF',end_type='max',end_color='F4A582'))
R=lambda c,col:f"Scorecard!${col}${rng[c][0]}:${col}${rng[c][1]}"
def pf(c,x): return f"=LOOKUP({x},{R(c,'C')},{R(c,'I')})" if c in num else f"=INDEX({R(c,'I')},MATCH({x},{R(c,'B')},0))"
# Policy
title(P,'Credit policy settings','My own illustrative limits. They are not TNG Digital, bank or regulator rules. Change any yellow cell.',[44,16,60])
head(P,4,['Setting','Value','Why it is here'])
pol=[('Approve at or above this score',600,'0','Full test set: 53% approved, 11.5% of those went bad (18.3% if all approved)'),('Decline below this score',560,'0','Scores in between go to a person for review'),
('Maximum total debt payments ÷ income',.60,'0%','Affordability cap, including the new instalment'),('Maximum late payments in past 2 years',2,'0','Too weak to score on (IV under 0.02), so used as a rule'),
('Minimum monthly income',1500,'#,##0','Leaves room for living costs'),('Loss if the loan goes bad (LGD)',.65,'0%','Assumed for unsecured lending; not measured in the data')]
for i,(k,v,f,w) in enumerate(pol,5):
    put(P,i,1,k);yellow(put(P,i,2,v,f));put(P,i,3,w,kind='note')
head(P,13,['Risk grade','Score from','Meaning'])
for i,(g,s,w) in enumerate([('E',0,'Very high risk'),('D',560,'High risk'),('C',590,'Medium risk'),('B',620,'Low risk'),('A',650,'Very low risk')],14):
    put(P,i,1,g);put(P,i,2,s,'0','in');put(P,i,3,w)
# Assessor
title(A,'Loan application assessor','Fill in the yellow cells. The score, checks and decision update by themselves.',[42,22,3,40,18,16])
sec(A,4,'Application (example applicant)')
inp=[('Loan amount',12000,'#,##0'),('Monthly gross income',4500,'#,##0'),('Existing monthly debt payments (no mortgage)',650,'#,##0'),('Monthly mortgage or rent payment',700,'#,##0'),
('Credit card balance owed',3200,'#,##0'),('Total credit card limit',10000,'#,##0'),('Years since first credit account',7,'0'),('Late payments in past 2 years',0,'0'),
('Employment length','1 year or more',None),('Home status','Rent / other',None),('Loan purpose','Debt consolidation',None),('Loan term','36 months',None),('Interest rate per year',.12,'0.0%')]
for i,(k,v,f) in enumerate(inp,5): put(A,i,1,k);yellow(put(A,i,2,v,f,al='right'))
for row,c in ((13,'emp'),(14,'home_g'),(15,'purpose_g'),(16,'term_g')):
    dv=DataValidation(type='list',formula1=R(c,'B'),allow_blank=False);A.add_data_validation(dv);dv.add(f'B{row}')
dv=DataValidation(type='decimal',operator='greaterThan',formula1='0',showErrorMessage=True,error='Enter a number above zero');A.add_data_validation(dv);dv.add('B5:B6')
dv=DataValidation(type='decimal',operator='greaterThanOrEqual',formula1='0',showErrorMessage=True,error='Enter zero or more');A.add_data_validation(dv);dv.add('B7:B12');dv.add('B17')
sec(A,19,'Worked out from the application')
calc=[('Loan ÷ annual income','=B5/(B6*12)','0.0%'),('Existing debt ÷ income (scorecard input)','=B7/B6','0.0%'),('Card utilisation','=IF(B10>0,B9/B10,0)','0.0%'),
('Term in months','=VALUE(LEFT(B16,2))','0'),('New monthly instalment','=IF(B17=0,B5/B23,-PMT(B17/12,B23,B5))','#,##0.00'),('Total debt payments ÷ income','=(B7+B8+B24)/B6','0.0%'),
('Largest loan within the debt cap','=MAX(0,IF(B17=0,(Policy!B7*B6-B7-B8)*B23,PV(B17/12,B23,-(Policy!B7*B6-B7-B8))))','#,##0'),
('Expected loss (chance × loss × loan)','=E18*Policy!B10*B5','#,##0')]
for i,(k,v,f) in enumerate(calc,20): put(A,i,1,k);put(A,i,2,v,f)
sec(A,4,'Decision',4)
A.merge_cells('D5:F6');x=A['D5'];x.value='=IF(OR(E15<Policy!B6,COUNTIF(E21:E24,"FAIL")>0),"DECLINE",IF(E15<Policy!B5,"REFER TO ANALYST","APPROVE"))'
x.font=F(size=20,bold=True);x.alignment=Alignment(horizontal='center',vertical='center');
for t,cf in(('APPROVE','CFE8D5'),('REFER TO ANALYST','FFE8A3'),('DECLINE','F8CFC4')):A.conditional_formatting.add('D5:F6',CellIsRule(operator='equal',formula=[f'"{t}"'],fill=fill(cf)))
head(A,8-1,['Scorecard item','Points','Best possible'],4)
xin={'lti':'B20','dti':'B21*100','revol_util':'B22*100','longest_credit_length':'B11','emp':'B13','purpose_g':'B15','home_g':'B14','term_g':'B16'}
# rows 8-? 8 items won't fit before 15 -> place points table lower
for rr in range(7,8):
    for cc in range(4,7): A.cell(rr,cc).value=None;A.cell(rr,cc).fill=PatternFill()
sec(A,8,'Main reason points were lost',4)
A.merge_cells('D9:G9');A['D9']='=INDEX(D28:D35,MATCH(MAX(G28:G35),G28:G35,0))&" cost "&MAX(G28:G35)&" points against the best band"';A['D9'].font=F();A['D9'].alignment=Alignment(wrap_text=True)
pass
A.merge_cells('D10:F11');A['D10']='=IF(COUNTIF(E21:E24,"FAIL")>0,"Policy checks failed: "&COUNTIF(E21:E24,"FAIL")&". See the table below.","All policy checks passed.")';A['D10'].font=F();A['D10'].alignment=Alignment(vertical='top',wrap_text=True)
sec(A,14,'Risk',4)
for i,(k,v,f) in enumerate([('Credit score','=SUM(E28:E35)','0'),('Risk grade','=LOOKUP(E15,Policy!B14:B18,Policy!A14:A18)',None),('Good:bad odds','=EXP((E15-Scorecard!B8)/Scorecard!B7)','0.0'),('Chance of going bad','=1/(1+E17)','0.0%')],15):
    put(A,i,4,k);put(A,i,5,v,f,bold=True,al='right')
head(A,20,['Policy check','Result','Limit'],4)
for i,(k,v,l,f) in enumerate([('Debt payments within cap','=IF(B25<=Policy!B7,"PASS","FAIL")','=Policy!B7','0%'),('Late payments within limit','=IF(B12<=Policy!B8,"PASS","FAIL")','=Policy!B8','0'),
('Income above minimum','=IF(B6>=Policy!B9,"PASS","FAIL")','=Policy!B9','#,##0'),('Card balance within its limit','=IF(B22<=1,"PASS","FAIL")',1,'0%')],21):
    put(A,i,4,k);put(A,i,5,v,al='center');put(A,i,6,l,f,'x')
A.conditional_formatting.add('E21:E24',CellIsRule(operator='equal',formula=['"FAIL"'],font=Font(color='B42318',bold=True)))
head(A,27,['Scorecard item','Points','Best band','Points lost'],4)
for i,(c,n) in enumerate(V,28):
    f=pf(c,xin[c]) if c!='emp' else f"=INDEX({R(c,'I')},MATCH(B13,{R(c,'B')},0))"
    put(A,i,4,n);put(A,i,5,f,'0');put(A,i,6,f"=MAX({R(c,'I')})",'0','x');g=A.cell(i,7,f'=F{i}-E{i}');g.font=F();g.number_format='0';g.border=line
A.column_dimensions['G'].width=12
A['A30']='Use one currency throughout. The scorecard uses ratios, so it';A['A31']='runs on ringgit, but it was trained on US borrowers. Treat';A['A32']='the result as a demonstration, not a lending decision.'
for q in(30,31,32):A.cell(q,1).font=F(color=GREY)
# Holdout
samp=te.sample(5000,random_state=7).reset_index(drop=True)
title(H,'5,000 loans the model never saw','Random sample of the 30% test set. Points and score are live lookups into the Scorecard tab.')
head(H,4,['Loan amount','Annual income','Debt ÷ income %','Card utilisation %','Credit history (yrs)','Employment (yrs, -1 = not stated)','Purpose','Home','Term','Went bad (1 = yes)']+['Pts: '+x for x in('loan ÷ income','debt ÷ income','utilisation','history','employment','purpose','home','term')]+['Score'])
H.row_dimensions[4].height=42
xs={'lti':'A{r}/B{r}','dti':'C{r}','revol_util':'D{r}','longest_credit_length':'E{r}','emp':'F{r}','purpose_g':'G{r}','home_g':'H{r}','term_g':'I{r}'}
cols=['loan_amnt','annual_inc','dti','revol_util','longest_credit_length','emp','purpose_g','home_g','term_g','bad_loan']
f0=Font(name='Arial',size=9)
for i,q in enumerate(samp[cols].itertuples(index=False),5):
    for j,v in enumerate(q,1):
        v=v.item() if hasattr(v,'item') else v
        c=H.cell(i,j,round(v,2) if isinstance(v,float) else v);c.font=f0
    for j,(c_,_) in enumerate(V,11): H.cell(i,j,pf(c_,xs[c_].format(r=i))).font=f0
    H.cell(i,19,f'=SUM(K{i}:R{i})').font=f0
for j,w in enumerate([11,12,10,11,10,14,28,14,11,10]+[9]*8+[9],1):H.column_dimensions[L(j)].width=w
H.freeze_panes='A5';H.auto_filter.ref='A4:S5004'
# Validation
title(W,'Does the scorecard work?','Live results on the 5,000-loan sample, then the full test set of 49,139 loans.',[26,11,11,11,13,13,13,13,13])
sec(W,4,'By score band (5,000-loan sample)')
head(W,5,['Score band','From','Below','Loans','Bad loans','Actual bad rate','Expected bad rate','Cumulative good','Cumulative bad','KS gap'])
W.row_dimensions[5].height=30
ed=[0,545,560,575,590,605,620,635,650,999];SC="'Holdout sample'!$S$5:$S$5004";BD="'Holdout sample'!$J$5:$J$5004"
for i,(l,h) in enumerate(zip(ed,ed[1:]),6):
    put(W,i,1,f'Below {h}' if l==0 else f'{l} and above' if h==999 else f'{l} to {h-1}');put(W,i,2,l,'0','in');put(W,i,3,h,'0','in')
    put(W,i,4,f'=COUNTIFS({SC},">="&B{i},{SC},"<"&C{i})','#,##0');put(W,i,5,f'=SUMIFS({BD},{SC},">="&B{i},{SC},"<"&C{i})','#,##0')
    put(W,i,6,f'=IF(D{i}=0,0,E{i}/D{i})','0.0%')
    put(W,i,7,f'=IF(D{i}=0,0,SUMPRODUCT(({SC}>=B{i})*({SC}<C{i})/(1+EXP(({SC}-Scorecard!$B$8)/Scorecard!$B$7)))/D{i})','0.0%')
    put(W,i,8,f'=(SUM(D$6:D{i})-SUM(E$6:E{i}))/(SUM(D$6:D$14)-SUM(E$6:E$14))','0.0%');put(W,i,9,f'=SUM(E$6:E{i})/SUM(E$6:E$14)','0.0%');put(W,i,10,f'=I{i}-H{i}','0.0%')
put(W,15,1,'Total',bold=True)
for c in(4,5):put(W,15,c,f'=SUM({L(c)}6:{L(c)}14)','#,##0',bold=True)
put(W,15,6,'=E15/D15','0.0%',bold=True);put(W,15,10,'=MAX(J6:J14)','0.0%',bold=True)
sec(W,18,'Cut-off tester')
put(W,19,1,'Approve at or above');yellow(put(W,19,2,600,'0'))
put(W,20,1,'Approval rate');put(W,20,2,f'=COUNTIFS({SC},">="&B19)/5000','0.0%')
put(W,21,1,'Bad rate if approved');put(W,21,2,f'=SUMIFS({BD},{SC},">="&B19)/COUNTIFS({SC},">="&B19)','0.0%')
put(W,22,1,'Bad loans avoided');put(W,22,2,f'=SUMIFS({BD},{SC},"<"&B19)/E15','0.0%')
put(W,23,1,'Good customers turned away');put(W,23,2,f'=(COUNTIFS({SC},"<"&B19)-SUMIFS({BD},{SC},"<"&B19))/(D15-E15)','0.0%')
sec(W,26,'Full test set (computed in Python)')
head(W,27,['Measure','Value'])
for i,(k,v,f) in enumerate([('Loans tested',len(te),'#,##0'),('AUC, test',AUC,'0.000'),('AUC, training',AUCtr,'0.000'),('KS, test',KS,'0.0%'),("AUC of the lender's own interest rate",AIR,'0.000')],28):put(W,i,1,k,al='left');put(W,i,2,v,f,'in')
W.row_dimensions[32].height=28
W['A34']='AUC 0.5 is a coin toss and 1.0 is perfect. 0.67 is modest. The interest rate the lender set, which reflects its own risk view, ranks these loans at 0.670, so eight simple inputs get almost all the way there.';W['A34'].font=F(color=GREY)
ch=BarChart();ch.type='col';ch.title='Bad rate falls as the score rises';ch.add_data(Reference(W,min_col=6,max_col=7,min_row=5,max_row=14),titles_from_data=True);ch.set_categories(Reference(W,min_col=1,min_row=6,max_row=14))
ch.series[0].graphicalProperties.solidFill=ORG;ch.series[1].graphicalProperties.solidFill='9AA3AE';ch.gapWidth=60;ch.height=9;ch.width=19;ch.y_axis.number_format='0%';fixchart(ch,leg=True);W.add_chart(ch,'D17')
title(N,'Notes','Where the data came from, what I did, and what this cannot do.')
notes(N,[('Data','LendingClub personal loans, 163,987 finished loans, as published by H2O.ai (github.com/h2oai/app-consumer-loan, data/loan.csv). US borrowers, US dollars. "Bad" is the file\'s bad_loan flag.'),
('Cleaning','Removed 193 rows with missing card utilisation, income or credit history. 163,794 rows left. Missing employment length kept as its own band, because those borrowers default more often.'),
('Split','70% training (114,655) and 30% test (49,139), random, same bad rate in both (18.3%).'),
('Method','Each input is cut into bands. Weight of evidence = ln(share of good loans in band ÷ share of bad loans in band). A logistic regression gives each input a weight, and weights are scaled into points.'),
('Left out on purpose','Interest rate: the lender sets it from its own risk view, so using it would copy their answer. State: not relevant outside the US. Late payments in past 2 years: information value 0.002, so it is a policy rule instead.'),
('Limits','1. Only approved loans are in the data, so rejected applicants are unseen (reject inference problem).\n2. US borrowers. A Malaysian lender would need to retrain on its own customers.\n3. The split is random, not by date, so it does not test how the model ages.\n4. Bands were set by hand on common-sense cut points.'),
('Colours','Yellow = change me. Blue = typed-in number. Black = formula. Green = link to another tab.')])
for w in(A,P,S,W,H,N):
    w.page_setup.orientation='landscape';w.page_setup.fitToWidth=1;w.page_setup.fitToHeight=0;w.sheet_properties.pageSetUpPr=__import__('openpyxl').worksheet.properties.PageSetupProperties(fitToPage=True)
wb.save(OUT/'Credit_Scorecard_and_Loan_Assessor.xlsx')
# web json
bs=[];
for l,h in zip(ed,ed[1:]):
    k=(ts>=l)&(ts<h);bs.append([l,h,int(k.sum()),int(y[k].sum())])
cut=[[c,int((ts>=c).sum()),int(y[ts>=c].sum())] for c in range(500,701,5)]
json.dump({'V':[dict(id=c,name=n,cuts=num.get(c),labels=LB[c],pts=[int(p) for p in pts[c]],bad=[round(float(q),4) for q in T[c]['sum']/T[c]['count']]) for c,n in V],'fac':fac,'off':off,'bands':bs,'cut':cut,'n':len(te),'bad':int(y.sum()),'auc':AUC,'ks':KS,'air':AIR},open(TMP/'score.json','w'))
