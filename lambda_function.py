import json
import boto3
import base64
import re

rekognition = boto3.client('rekognition', region_name='us-east-1')
s3           = boto3.client('s3',          region_name='us-east-1')

BUCKET_NAME = 'cmps465-uploads-hussein'

CORS_HEADERS = {
    'Access-Control-Allow-Origin':  '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

# ── Sentiment lexicon ─────────────────────────────────────────────────────────
POSITIVE = {
    'good','great','excellent','amazing','wonderful','fantastic','love','best',
    'perfect','awesome','outstanding','superb','happy','pleased','satisfied',
    'recommend','beautiful','easy','helpful','fast','nice','enjoy','impressive',
    'brilliant','exceptional','delightful','comfortable','reliable','friendly',
    'smooth','clean','solid','sturdy','lightweight','affordable','efficient',
    'responsive','intuitive','stylish','elegant','premium','worth','value',
    'durable','quality','innovative','refreshing','charming','positive','loved',
    'pleased','glad','thrilled','ecstatic','grateful','appreciate','like',
    'works','well','better','incredible','magnificent','glorious','superb',
    'flawless','spotless','immaculate','sensational','spectacular','terrific',
}

NEGATIVE = {
    'bad','terrible','awful','horrible','worst','hate','poor','useless',
    'disappointed','disappointing','broken','cheap','waste','slow','difficult',
    'problem','issue','fail','failed','return','refund','defective','misleading',
    'overpriced','expensive','flimsy','fragile','weak','unreliable','confusing',
    'complicated','frustrating','annoying','boring','dull','ugly','dirty',
    'disgusting','horrible','dreadful','appalling','atrocious','inferior',
    'mediocre','substandard','unacceptable','unsatisfactory','inadequate',
    'pathetic','ridiculous','worthless','regret','avoid','scam','fraud','fake',
    'broken','stop','stopped','never','cannot','impossible','error','errors',
}

NEGATORS = {'not', "n't", 'never', 'no', 'none', 'nothing', 'neither', 'hardly', 'barely'}

STOP_WORDS = {
    'the','a','an','is','are','was','were','be','been','being','have','has',
    'had','do','does','did','will','would','could','should','may','might',
    'shall','can','this','that','these','those','i','you','he','she','it',
    'we','they','my','your','his','her','its','our','their','and','but',
    'or','so','if','in','on','at','to','for','of','with','by','from',
    'up','about','into','through','during','before','after','above','below',
}

def tokenize(text):
    return re.findall(r"\b[a-z']+\b", text.lower())

def analyze_sentiment_local(text):
    tokens = tokenize(text)
    pos = neg = 0

    for i, word in enumerate(tokens):
        negated = bool(set(tokens[max(0, i-3):i]) & NEGATORS)
        if word in POSITIVE:
            neg += 1 if negated else 0
            pos += 0 if negated else 1
        elif word in NEGATIVE:
            pos += 1 if negated else 0
            neg += 0 if negated else 1

    total = pos + neg
    if total == 0:
        sentiment = 'NEUTRAL'
        scores = {'Positive': 0.08, 'Negative': 0.05, 'Neutral': 0.82, 'Mixed': 0.05}
    elif pos > 0 and neg > 0:
        sentiment = 'MIXED'
        p = round(pos / total, 2)
        n = round(neg / total, 2)
        scores = {'Positive': p, 'Negative': n, 'Neutral': round(1 - p - n - 0.05, 2), 'Mixed': 0.05}
    elif pos >= neg:
        ratio = min(pos / (total + 1), 0.98)
        sentiment = 'POSITIVE'
        scores = {'Positive': round(0.55 + ratio * 0.4, 2), 'Negative': 0.03, 'Neutral': 0.09, 'Mixed': 0.03}
    else:
        ratio = min(neg / (total + 1), 0.98)
        sentiment = 'NEGATIVE'
        scores = {'Positive': 0.03, 'Negative': round(0.55 + ratio * 0.4, 2), 'Neutral': 0.09, 'Mixed': 0.03}

    return sentiment, scores

def extract_key_phrases(text, max_phrases=6):
    tokens = tokenize(text)
    candidates = []
    i = 0
    while i < len(tokens):
        word = tokens[i]
        if word not in STOP_WORDS and len(word) > 3 and word.isalpha():
            phrase = [word]
            j = i + 1
            while j < len(tokens) and tokens[j] not in STOP_WORDS and len(tokens[j]) > 2:
                phrase.append(tokens[j])
                j += 1
            candidates.append(' '.join(phrase))
            i = j
        else:
            i += 1
    seen = set()
    unique = []
    for p in candidates:
        if p not in seen:
            seen.add(p)
            unique.append(p)
    return unique[:max_phrases]

def detect_language(text):
    arabic   = sum(1 for c in text if '\u0600' <= c <= '\u06FF')
    french   = sum(1 for c in text if c in 'éàèùâêîôûçœæ')
    spanish  = sum(1 for c in text if c in 'áéíóúüñ¿¡')
    if arabic > 2:   return 'ar'
    if french > 1:   return 'fr'
    if spanish > 1:  return 'es'
    return 'en'

# ─────────────────────────────────────────────────────────────────────────────

def ok(data):
    return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': json.dumps(data)}

def err(msg, code=400):
    return {'statusCode': code, 'headers': CORS_HEADERS, 'body': json.dumps({'error': msg})}

def lambda_handler(event, context):
    if event.get('httpMethod') == 'OPTIONS':
        return {'statusCode': 200, 'headers': CORS_HEADERS, 'body': ''}

    try:
        body = json.loads(event.get('body', '{}'))
    except Exception:
        return err('Invalid JSON body')

    action = body.get('action')

    # ── IMAGE ANALYSIS (AWS Rekognition) ─────────────────────────────────────
    if action == 'analyze_image':
        image_b64 = body.get('image', '')
        if not image_b64:
            return err('No image provided')

        try:
            image_bytes = base64.b64decode(image_b64)
        except Exception:
            return err('Invalid base64 image')

        try:
            s3.put_object(Bucket=BUCKET_NAME, Key='uploads/last_image.jpg', Body=image_bytes)
        except Exception:
            pass

        try:
            label_resp = rekognition.detect_labels(
                Image={'Bytes': image_bytes},
                MaxLabels=12,
                MinConfidence=65,
            )
            labels = [{'name': l['Name'], 'confidence': round(l['Confidence'], 1)}
                      for l in label_resp['Labels']]
        except Exception as e:
            return err(f'Rekognition DetectLabels failed: {str(e)}')

        try:
            text_resp = rekognition.detect_text(Image={'Bytes': image_bytes})
            texts = [t['DetectedText'] for t in text_resp['TextDetections']
                     if t['Type'] == 'LINE']
        except Exception:
            texts = []

        try:
            face_resp = rekognition.detect_faces(
                Image={'Bytes': image_bytes},
                Attributes=['ALL'],
            )
            faces = []
            for face in face_resp['FaceDetails']:
                top_emotion = max(face.get('Emotions', []),
                                  key=lambda e: e['Confidence'],
                                  default=None)
                faces.append({
                    'age_range': face.get('AgeRange', {}),
                    'emotion':   top_emotion['Type']       if top_emotion else 'UNKNOWN',
                    'emotion_confidence': round(top_emotion['Confidence'], 1) if top_emotion else 0,
                    'smile':     face.get('Smile', {}).get('Value', False),
                    'eyeglasses': face.get('Eyeglasses', {}).get('Value', False),
                })
        except Exception:
            faces = []

        return ok({'labels': labels, 'detected_text': texts, 'faces': faces})

    # ── TEXT / SENTIMENT ANALYSIS (Lambda NLP engine) ────────────────────────
    elif action == 'analyze_text':
        text = body.get('text', '').strip()
        if not text:
            return err('No text provided')

        sentiment, scores      = analyze_sentiment_local(text)
        key_phrases            = extract_key_phrases(text)
        detected_language      = detect_language(text)

        return ok({
            'sentiment':        sentiment,
            'sentiment_scores': scores,
            'key_phrases':      key_phrases,
            'language':         detected_language,
        })

    return err('Invalid action')
