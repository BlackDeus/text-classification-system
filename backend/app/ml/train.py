from pathlib import Path
import time
import numpy as np
import pandas as pd
import joblib
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report, ConfusionMatrixDisplay
from app.ml.preprocessing import preprocess_text
from app.ml.dataset import ROOT

def split(df):
    rng=np.random.default_rng(42)
    sets=[[],[],[]]
    for _, part in df.groupby('category'):
        groups=rng.permutation(sorted(part.group_id.unique()))
        for dest, group_ids in zip(sets,[groups[:14],groups[14:17],groups[17:]]):
            dest.extend(part.index[part.group_id.isin(group_ids)])
    return [df.loc[idx].reset_index(drop=True) for idx in sets]

def xy(df): return df.title+' '+df.text, df.category

def pipeline(est):
    return Pipeline([('tfidf',TfidfVectorizer(preprocessor=preprocess_text, token_pattern=r"(?u)\b\w+(?:'\w+)*\b", ngram_range=(1,2),max_features=20000,min_df=2,max_df=.95)),('classifier',est)])

def metrics(model,x,y):
    start=time.perf_counter(); pred=model.predict(x); elapsed=time.perf_counter()-start
    p,r,f,_=precision_recall_fscore_support(y,pred,average='macro',zero_division=0)
    return dict(accuracy=accuracy_score(y,pred),macro_precision=p,macro_recall=r,macro_f1=f,mean_prediction_ms=elapsed*1000/len(y))

def main():
    df=pd.read_csv(ROOT/'datasets'/'requests.csv')
    train,val,test=split(df)
    out=ROOT/'artifacts'; out.mkdir(exist_ok=True)
    for name,part in zip(['train','validation','test'],[train,val,test]):
        part.to_csv(ROOT/'datasets'/f'{name}.csv',index=False,encoding='utf-8-sig'); print(name,len(part))
    x,y=xy(train); xv,yv=xy(val); xt,yt=xy(test)
    models={'Logistic Regression':pipeline(LogisticRegression(max_iter=1000,random_state=42)), 'Multinomial NB':pipeline(MultinomialNB()), 'Linear SVM':pipeline(LinearSVC(random_state=42))}
    rows=[]
    for name,model in models.items():
        start=time.perf_counter(); model.fit(x,y); duration=time.perf_counter()-start
        rows.append(dict(model=name,training_seconds=duration,**metrics(model,xv,yv)))
    results=pd.DataFrame(rows).sort_values('macro_f1',ascending=False,kind='stable'); print(results.to_string(index=False)); results.to_csv(out/'validation_metrics.csv',index=False)
    winner=results.iloc[0]['model']; model=models[winner]
    if winner=='Linear SVM':
        cv=list(StratifiedGroupKFold(n_splits=5,shuffle=True,random_state=42).split(x,y,train.group_id))
        model=CalibratedClassifierCV(pipeline(LinearSVC(random_state=42)),cv=cv,method='sigmoid').fit(x,y)
    print('Selected:',winner)
    result=metrics(model,xt,yt); print('TEST:',result)
    pd.DataFrame([dict(model=winner,**result)]).to_csv(out/'test_metrics.csv',index=False)
    pred=model.predict(xt)
    pd.DataFrame(classification_report(yt,pred,output_dict=True,zero_division=0)).T.to_csv(out/'classification_report.csv')
    fig,ax=plt.subplots(figsize=(11,9)); ConfusionMatrixDisplay.from_predictions(yt,pred,ax=ax,cmap='Greys',xticks_rotation=45,colorbar=False); fig.tight_layout(); fig.savefig(out/'confusion_matrix.png',dpi=300); plt.close(fig)
    joblib.dump(model,out/'model.joblib'); print('Saved:',out/'model.joblib')

if __name__=='__main__': main()
