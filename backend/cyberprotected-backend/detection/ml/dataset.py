import pandas as pd
from sklearn.preprocessing import LabelEncoder

df = pd.read_csv("PhiUSIIL_Phishing_URL_Dataset.csv")

le = LabelEncoder()      # <-- parentheses are required
og=df["TLD"]
df["TLD"] = le.fit_transform(df["TLD"].astype(str))

# print(df["TLD"])
dict={}
for i,val in enumerate(df["TLD"]):
    dict[og[i]]=int(df["TLD"][i])

# print(dict)
