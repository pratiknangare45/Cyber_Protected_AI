from difflib import SequenceMatcher
import re
import ipaddress
from typing import Counter
import tldextract
from urllib.parse import urlparse
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "PhiUSIIL_Phishing_URL_Dataset.csv"
LEGITIMATE_URLS_PATH = BASE_DIR / "legitimate_urls.csv"
# -----------------------------
# Helper Functions
# -----------------------------

def is_ip(domain):
    try:
        ipaddress.ip_address(domain)
        return 1
    except:
        return 0


def no_of_letters_in_url(url):
    # Extract hostname
    hostname = urlparse(url).hostname

    if hostname is None:
        return 0

    # Remove "www."
    if hostname.startswith("www."):
        hostname = hostname[4:]

    # Count only alphabetic characters
    letters = len(re.findall(r"[A-Za-z]", hostname))

    # Match the dataset pattern
    return max(0, letters - 1)


def count_digits(text):
    return sum(c.isdigit() for c in text)


def count_special(url):
    hostname = urlparse(url).hostname

    if hostname is None:
        return 0

    # Remove leading www.
    if hostname.startswith("www."):
        hostname = hostname[4:]

    # Count non-alphanumeric characters
    return len(re.findall(r'[^A-Za-z0-9]', hostname))


# Approximation
def char_continuation_rate(url):
    if len(url) < 2:
        return 0

    def get_type(ch):
        if ch.isalpha():
            return "L"
        elif ch.isdigit():
            return "D"
        else:
            return "S"

    same = 1

    for i in range(len(url) - 1):
        if get_type(url[i]) == get_type(url[i + 1]):
            same += 1

    return round(same / (len(url) - 1), 1)
    # longest = 1
    # current = 1

    # for i in range(1, len(url)):
    #     if url[i].isalnum() == url[i-1].isalnum():
    #         current += 1
    #         longest = max(longest, current)
    #     else:
    #         current = 1

    # return round(longest / len(url), 1)


# Approximation



# -----------------------------
# Load Dataset Resources Once
# -----------------------------

df = pd.read_csv(
    DATASET_PATH,
    usecols=["URL", "TLD", "label"]
)

df_urls = pd.read_csv(LEGITIMATE_URLS_PATH)

legitimate_domains = (
    df_urls["domain"]
    .dropna()
    .drop_duplicates()
    .tolist()
)

# Character probabilities
all_chars = "".join(df["URL"].astype(str)).lower()

counter = Counter(all_chars)
total = sum(counter.values())

char_prob = {
    c: counter[c] / total
    for c in counter
} if total else {}


def url_similarity_index(url):
    try:
        domain = urlparse(url).netloc.lower().replace("www.", "")

        if not domain:
            return 0

        best_score = 1

        for legit in legitimate_domains:
            score = SequenceMatcher(None, domain, legit).ratio()
            best_score = max(best_score, score)

        return round(best_score * 100, 1)

    except Exception:
        return 0


def url_char_prob(url):
    if not url:
        return 0

    url = url.lower()
    probs = [char_prob.get(ch, 0) for ch in url]

    return round(sum(probs) / len(probs), 6)


# TLD probabilities — calculated once
tld_prob = (
    df.groupby("TLD")["label"]
    .mean()
    .round(2)
    .to_dict()
)


def TLDLegitimateProb(url):
    try:
        domain = urlparse(url).hostname

        if not domain:
            return 0

        tld = tldextract.extract(url).suffix

        return tld_prob.get(tld, 0)

    except Exception:
        return 0



# -----------------------------
# URL Feature Extraction
# -----------------------------

def extract_url_features(url):

    feature = {}

    parsed = urlparse(url)

    domain = parsed.netloc

    ext = tldextract.extract(url)

    # Raw
    feature["URL"] = url
    feature["Domain"] = domain

    # Length
    feature["URLLength"] = len(url)-1
    feature["DomainLength"] = len(domain)

    # Domain
    feature["IsDomainIP"] = is_ip(domain)
    
    data = ext.suffix
    feature["TLD"] = data
    feature["TLDLength"] = len(ext.suffix)

    feature["NoOfSubDomain"] = len(ext.subdomain.split(".")) if ext.subdomain else 0

    # Approximate Dataset Features
    feature["URLSimilarityIndex"] = url_similarity_index(url)

    feature["CharContinuationRate"] = char_continuation_rate(url)

    feature["URLCharProb"] = url_char_prob(url)

    # Placeholder
    feature["TLDLegitimateProb"] = TLDLegitimateProb(url)

    # Obfuscation
    feature["HasObfuscation"] = 1 if "%" in url else 0

    feature["NoOfObfuscatedChar"] = url.count("%")

    feature["ObfuscationRatio"] = round(
        feature["NoOfObfuscatedChar"] /
        feature["URLLength"],4
    ) if feature["URLLength"] else 0

    # Character Counts
    feature["NoOfLettersInURL"] = no_of_letters_in_url(url)

    feature["LetterRatioInURL"] = round(
        feature["NoOfLettersInURL"] /
        feature["URLLength"],4
    )

    feature["NoOfDegitsInURL"] = count_digits(url)

    feature["DegitRatioInURL"] = round(
        feature["NoOfDegitsInURL"] /
        feature["URLLength"],4
    )

    feature["NoOfEqualsInURL"] = url.count("=")

    feature["NoOfQMarkInURL"] = url.count("?")

    feature["NoOfAmpersandInURL"] = url.count("&")

    feature["NoOfOtherSpecialCharsInURL"] = count_special(url)

    feature["SpacialCharRatioInURL"] = round(
        feature["NoOfOtherSpecialCharsInURL"] /
        feature["URLLength"],4
    )

    feature["IsHTTPS"] = 1 if parsed.scheme.lower() == "https" else 0

    return feature


# -----------------------------
# Example
# -----------------------------

if __name__ == "__main__":

    url = "https://www.google.com/search?q=python"

    features = extract_url_features(url)

    for k,v in features.items():
        print(f"{k:30} : {v}")