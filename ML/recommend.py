import pandas as pd
import warnings
warnings.filterwarnings('ignore')

# ─── Load (RAM safe) ──────────────────────────────────────────────────────────
df = pd.read_csv("final_dataset.csv", low_memory=False)

for col in ['name','country','continent','state','city','type','description']:
    if col in df.columns:
        df[col] = df[col].fillna('').astype(str).str.strip()

df['type']    = df['type'].str.lower()
df['country'] = df['country'].str.strip()
df['state']   = df['state'].str.strip()

# NO cosine_similarity — pure filter based (RAM safe)

# ─── Category Map ─────────────────────────────────────────────────────────────
CATEGORY_MAP = {
    'adventure'  : ['adventure'],
    'nature'     : ['nature', 'botanical', 'botanical garden', 'environmental', 'scenic'],
    'mountains'  : ['nature', 'valley', 'scenic', 'hill station', 'hill'],
    'beach'      : ['beach', 'beaches', 'recreational', 'promenade'],
    'historical' : ['historical', 'war memorial', 'monument', 'fort', 'palace',
                    'stepwell', 'observatory', 'landmark', 'ruins', 'tomb'],
    'cultural'   : ['cultural', 'culture', 'artistic', 'market', 'city'],
    'religious'  : ['religious', 'temple', 'shrine', 'mosque', 'church', 'religious shrine'],
    'wildlife'   : ['wildlife', 'zoo', 'national park', 'environmental'],
    'urban'      : ['urban', 'park', 'garden', 'promenade', 'government building'],
    'science'    : ['science', 'scientific'],
    'camping'    : ['adventure', 'nature'],
    'forest'     : ['nature', 'environmental', 'forest'],
    'amusement'  : ['amusement park', 'recreational', 'theme park'],
    'museum'     : ['museum', 'artistic'],
    'lake'       : ['lake', 'nature', 'scenic'],
    'nightlife'  : ['nightlife', 'urban', 'city'],
    'cuisine'    : ['cuisine', 'market', 'city'],
    'wellness'   : ['wellness', 'nature', 'scenic'],
    'seclusion'  : ['seclusion', 'nature', 'scenic', 'valley'],
}

# ─── Helpers ──────────────────────────────────────────────────────────────────
def _by_category(filtered_df, category):
    cat      = category.lower()
    keywords = CATEGORY_MAP.get(cat, [cat])
    pattern  = '|'.join(keywords)
    mask = (
        filtered_df['type'].isin(keywords) |
        filtered_df['type'].str.contains(pattern, na=False) |
        filtered_df['description'].str.lower().str.contains(pattern, na=False)
    )
    return filtered_df[mask]

def _to_records(filtered_df, limit=12):
    cols = [c for c in ['name','country','state','city','type','rating','description'] if c in filtered_df.columns]
    return filtered_df[cols].head(limit).to_dict(orient='records')

# ─── Public Functions ─────────────────────────────────────────────────────────
def get_all_countries():
    return sorted(df[df['country'] != '']['country'].unique().tolist())

def get_india_states():
    india = df[df['country'].str.lower() == 'india']
    states = india[india['state'] != '']['state'].unique().tolist()
    return sorted(set(states))

def get_all_categories():
    return sorted(CATEGORY_MAP.keys())

def recommend_by_country_and_category(country: str, category: str):
    filtered = df[df['country'].str.lower() == country.lower()]
    if category:
        filtered = _by_category(filtered, category)
    if filtered.empty:
        return []
    return _to_records(filtered)

def recommend_india_by_state_and_category(state: str, category: str):
    filtered = df[
        (df['country'].str.lower() == 'india') &
        (df['state'].str.lower() == state.lower())
    ]
    if category:
        filtered = _by_category(filtered, category)
    if filtered.empty:
        return []
    return _to_records(filtered)