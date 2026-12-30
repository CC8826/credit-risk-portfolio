"""Clean the loan data, split it 70/30, band each input and check its predictive power."""
from paths import RAW,TMP
import pandas as pd,numpy as np,json
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score,roc_curve
from sklearn.model_selection import train_test_split
d=pd.read_csv(RAW/'loans.csv')
n0=len(d)
d['term']=d.term.str.strip().str[:2].astype(int)
d=d[(d.annual_inc>=1000)]
d['lti']=d.loan_amnt/d.annual_inc
d=d.dropna(subset=['dti','revol_util','delinq_2yrs','longest_credit_length','total_acc'])
print(n0,len(d),d.bad_loan.mean())
d['emp']=d.emp_length.fillna(-1)
num={'lti':[.1,.15,.2,.25,.3,.4],'dti':[8,12,16,20,24,28],'revol_util':[20,35,50,65,80],'delinq_2yrs':[1,2],
'longest_credit_length':[6,10,15,20],'emp':[0,1]}
pm={'credit_card':'Credit card refinancing','debt_consolidation':'Debt consolidation','small_business':'Small business','car':'Car / major purchase / wedding','major_purchase':'Car / major purchase / wedding','wedding':'Car / major purchase / wedding','home_improvement':'Home improvement'}
d['purpose_g']=d.purpose.map(pm).fillna('Other (medical, moving, etc.)')
d['home_g']=d.home_ownership.map({'MORTGAGE':'Mortgage','OWN':'Own outright'}).fillna('Rent / other')
d['term_g']=d.term.astype(str)+' months'
tr,te=train_test_split(d,test_size=.3,random_state=42,stratify=d.bad_loan)
def lab(v,cuts): return np.searchsorted(cuts,v,side='right')
def woe(x,y):
    t=pd.DataFrame({'x':x,'y':y}).groupby('x').y.agg(['count','sum']); t['good']=t['count']-t['sum']
    pg=t.good/t.good.sum();pb=t['sum']/t['sum'].sum(); t['woe']=np.log(pg/pb); t['iv']=(pg-pb)*t.woe; return t
T={};Xtr={};Xte={}
for c in list(num)+['purpose_g','home_g','term_g']:
    f=(lambda s:lab(s[c].values,num[c])) if c in num else (lambda s:s[c].values)
    t=woe(f(tr),tr.bad_loan.values); T[c]=t
    Xtr[c]=pd.Series(f(tr)).map(t.woe).values; Xte[c]=pd.Series(f(te)).map(t.woe).values
    print(c,round(t.iv.sum(),4)); print(t.round(3).to_string())
Xtr=pd.DataFrame(Xtr);Xte=pd.DataFrame(Xte)
m=LogisticRegression(C=1e6).fit(Xtr,tr.bad_loan)
print(dict(zip(Xtr,m.coef_[0].round(3))),m.intercept_)
for X,y in((Xtr,tr.bad_loan),(Xte,te.bad_loan)):
    p=m.predict_proba(X)[:,1];fpr,tpr,_=roc_curve(y,p);print('auc',roc_auc_score(y,p),'ks',(tpr-fpr).max(),p.mean(),y.mean())
print('int_rate benchmark',roc_auc_score(te.bad_loan,te.int_rate))
import pickle;pickle.dump((d,tr,te,T,num,m,list(Xtr),Xte),open(TMP/'model.pkl','wb'))
