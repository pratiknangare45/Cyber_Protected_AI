import pandas as pd

from .url_features import extract_url_features
from .html_features_part1 import extract_html_features_part1
from .html_features_part2 import extract_html_features_part2
# import calculator.views as inp

def extract_features(url):

    feature = {}

    # URL Features
    feature.update(extract_url_features(url))

    # HTML Part 1
    feature.update(extract_html_features_part1(url))

    # HTML Part 2
    feature.update(extract_html_features_part2(url))
    

    # Dataset Order
    ordered = {

        # "URL": feature.get("URL", ""),

        "URLLength": feature.get("URLLength", 0),

        # "Domain": feature.get("Domain", ""),

        "DomainLength": feature.get("DomainLength", 0),

        "IsDomainIP": feature.get("IsDomainIP", 0),

        "TLD": feature.get("TLD", ""),

        "URLSimilarityIndex": feature.get("URLSimilarityIndex", 0),

        "CharContinuationRate": feature.get("CharContinuationRate", 0),

        "TLDLegitimateProb": feature.get("TLDLegitimateProb", 0),

        "URLCharProb": feature.get("URLCharProb", 0),

        "TLDLength": feature.get("TLDLength", 0),

        "NoOfSubDomain": feature.get("NoOfSubDomain", 0),

        "HasObfuscation": feature.get("HasObfuscation", 0),

        "NoOfObfuscatedChar": feature.get("NoOfObfuscatedChar", 0),

        "ObfuscationRatio": feature.get("ObfuscationRatio", 0),

        "NoOfLettersInURL": feature.get("NoOfLettersInURL", 0),

        "LetterRatioInURL": feature.get("LetterRatioInURL", 0),

        "NoOfDegitsInURL": feature.get("NoOfDegitsInURL", 0),

        "DegitRatioInURL": feature.get("DegitRatioInURL", 0),

        "NoOfEqualsInURL": feature.get("NoOfEqualsInURL", 0),

        "NoOfQMarkInURL": feature.get("NoOfQMarkInURL", 0),

        "NoOfAmpersandInURL": feature.get("NoOfAmpersandInURL", 0),

        "NoOfOtherSpecialCharsInURL": feature.get("NoOfOtherSpecialCharsInURL", 0),

        "SpacialCharRatioInURL": feature.get("SpacialCharRatioInURL", 0),

        "IsHTTPS": feature.get("IsHTTPS", 0),

        "LineOfCode": feature.get("LineOfCode", 0),

        "LargestLineLength": feature.get("LargestLineLength", 0),

        "HasTitle": feature.get("HasTitle", 0),

        # "Title": feature.get("Title", ""),

        "DomainTitleMatchScore": feature.get("DomainTitleMatchScore", 0),

        "URLTitleMatchScore": feature.get("URLTitleMatchScore", 0),

        "HasFavicon": feature.get("HasFavicon", 0),

        "Robots": feature.get("Robots", 0),

        "IsResponsive": feature.get("IsResponsive", 0),

        "NoOfURLRedirect": feature.get("NoOfURLRedirect", 0),

        "NoOfSelfRedirect": feature.get("NoOfSelfRedirect", 0),

        "HasDescription": feature.get("HasDescription", 0),

        "NoOfPopup": feature.get("NoOfPopup", 0),

        "NoOfiFrame": feature.get("NoOfiFrame", 0),

        "HasExternalFormSubmit": feature.get("HasExternalFormSubmit", 0),

        "HasSocialNet": feature.get("HasSocialNet", 0),

        "HasSubmitButton": feature.get("HasSubmitButton", 0),

        "HasHiddenFields": feature.get("HasHiddenFields", 0),

        "HasPasswordField": feature.get("HasPasswordField", 0),

        "Bank": feature.get("Bank", 0),

        "Pay": feature.get("Pay", 0),

        "Crypto": feature.get("Crypto", 0),

        "HasCopyrightInfo": feature.get("HasCopyrightInfo", 0),

        "NoOfImage": feature.get("NoOfImage", 0),

        "NoOfCSS": feature.get("NoOfCSS", 0),

        "NoOfJS": feature.get("NoOfJS", 0),

        "NoOfSelfRef": feature.get("NoOfSelfRef", 0),

        "NoOfEmptyRef": feature.get("NoOfEmptyRef", 0),

        "NoOfExternalRef": feature.get("NoOfExternalRef", 0)
    }

    return ordered

# ---------------------------------
# Example
# ---------------------------------
Extracted_Feature1=pd.DataFrame()
def newurl(url):

    # url="https://secure-paypal-login.verify-account.example.com"

    features = extract_features(url)

    df = pd.DataFrame([features])
    df.drop(columns=["URL", "Domain", "Title"], inplace=True)
    Extracted_Feature1=df
    return Extracted_Feature1
#print(Extracted_Feature)


if __name__ == "__main__":

    url = "https://www.nerdscandy.com"

    features = extract_features(url)
    print(features)
    df = pd.DataFrame([features])
    df.drop(columns=["URL", "Domain", "Title"], inplace=True)
    Extracted_Feature=df
    