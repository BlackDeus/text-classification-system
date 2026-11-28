import time
import pandas as pd
import joblib
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline, FeatureUnion
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import classification_report, ConfusionMatrixDisplay
from app.ml.preprocessing import preprocess_text
from app.ml.dataset import ROOT
from app.ml.train import metrics, xy

def pipeline(est):
    return Pipeline([('tfidf',FeatureUnion([('word',TfidfVectorizer(preprocessor=preprocess_text,ngram_range=(1,2),min_df=2,max_features=20000)),('char',TfidfVectorizer(preprocessor=preprocess_text,analyzer='char_wb',ngram_range=(3,5),min_df=2,max_features=40000))])),('classifier',est)])
def main():
    train,val,test=[pd.read_csv(ROOT/'datasets'/f'{n}.csv') for n in ('train','validation','test')]
    x,y=xy(train); xv,yv=xy(val); xt,yt=xy(test)
    cv=list(StratifiedGroupKFold(n_splits=5,shuffle=True,random_state=42).split(x,y,train.group_id))
    rows=[]; winners={}
    for name,params in [('Logistic Regression',[.5,2,8]),('Multinomial NB',[.01,.1,1]),('Linear SVM',[.1,1,5])]:
        for p in params:
            est=LogisticRegression(C=p,max_iter=1000,random_state=42) if name=='Logistic Regression' else MultinomialNB(alpha=p) if name=='Multinomial NB' else LinearSVC(C=p,random_state=42)
            model=pipeline(est)
            if name=='Linear SVM': model=CalibratedClassifierCV(model,cv=cv,method='sigmoid')
            start=time.perf_counter(); model.fit(x,y); row=dict(model=name,parameter=p,training_seconds=time.perf_counter()-start,**metrics(model,xv,yv)); rows.append(row)
            if name not in winners or row['macro_f1']>winners[name][0]['macro_f1']: winners[name]=(row,model)
    out=ROOT/'artifacts'; out.mkdir(exist_ok=True)
    pd.DataFrame(rows).to_csv(out/'tuning_metrics.csv',index=False)
    results=pd.DataFrame([r for r,m in winners.values()]).sort_values('macro_f1',ascending=False); print(results.to_string(index=False)); results.to_csv(out/'validation_metrics.csv',index=False)
    name=results.iloc[0]['model']; model=winners[name][1]; result=metrics(model,xt,yt); print('Selected:',name); print('TEST:',result)
    pd.DataFrame([dict(model=name,**result)]).to_csv(out/'test_metrics.csv',index=False)
    pred=model.predict(xt); pd.DataFrame(classification_report(yt,pred,output_dict=True,zero_division=0)).T.to_csv(out/'classification_report.csv')
    fig,ax=plt.subplots(figsize=(11,9)); ConfusionMatrixDisplay.from_predictions(yt,pred,ax=ax,cmap='Greys',xticks_rotation=45,colorbar=False); fig.tight_layout(); fig.savefig(out/'confusion_matrix.png',dpi=300); plt.close(fig)
    joblib.dump(model,out/'model.joblib'); print('Saved:',out/'model.joblib')
if __name__=='__main__': main()
