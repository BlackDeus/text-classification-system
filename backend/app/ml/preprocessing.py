import re
import unicodedata

def preprocess_text(text):
    text = unicodedata.normalize('NFKC', text).lower()
    text = text.translate(str.maketrans({'’': "'", 'ʼ': "'", '`': "'"}))
    text = re.sub(r'https?://\S+|www\.\S+', ' url_token ', text)
    text = re.sub(r'[\w.+-]+@[\w.-]+\.[a-z]{2,}', ' email_token ', text)
    text = re.sub(r"[^\w\s']", ' ', text)
    return ' '.join(text.split())
