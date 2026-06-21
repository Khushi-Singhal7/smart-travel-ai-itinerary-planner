import pandas as pd
import warnings
warnings.filterwarnings('ignore')

print("Merging datasets...")
frames = []

# ─── 1. INDIA.CSV (real names) ────────────────────────────────────────────────
try:
    df = pd.read_csv("india.csv", low_memory=False)
    std = pd.DataFrame()
    std['name']        = df['Name'].astype(str).str.strip()
    std['country']     = 'India'
    std['continent']   = 'Asia'
    std['state']       = df['State'].astype(str).str.strip()
    std['city']        = df['City'].astype(str).str.strip()
    std['type']        = df['Type'].astype(str).str.strip().str.lower()
    std['rating']      = pd.to_numeric(df['Google review rating'], errors='coerce')
    std['description'] = df['Type'].astype(str) + " in " + df['City'].astype(str) + ", " + df['State'].astype(str)
    std['source']      = 'india'
    frames.append(std)
    print(f"  india.csv: {len(std)} records")
except Exception as e:
    print(f"  india.csv skipped: {e}")

# ─── 2. GLOBAL_MAIN.CSV (real names) ─────────────────────────────────────────
try:
    df = pd.read_csv("global_main.csv", low_memory=False)
    std = pd.DataFrame()
    std['name']        = df['Destination Name'].astype(str).str.strip()
    std['country']     = df['Country'].astype(str).str.strip()
    std['continent']   = df['Continent'].astype(str).str.strip()
    std['state']       = ''
    std['city']        = ''
    std['type']        = df['Type'].astype(str).str.strip().str.lower()
    std['rating']      = pd.to_numeric(df['Avg Rating'], errors='coerce')
    std['description'] = df['Type'].astype(str) + " in " + df['Country'].astype(str) + ". Best Season: " + df['Best Season'].astype(str)
    std['source']      = 'global_main'
    frames.append(std)
    print(f"  global_main.csv: {len(std)} records")
except Exception as e:
    print(f"  global_main.csv skipped: {e}")

# ─── 3. CITIES_DATA.CSV (real city names) ────────────────────────────────────
try:
    df = pd.read_csv("cities_data.csv", low_memory=False)
    cat_cols  = ['culture','adventure','nature','beaches','nightlife','cuisine','wellness','urban','seclusion']
    existing  = [c for c in cat_cols if c in df.columns]
    def get_top_cat(row):
        try:
            scores = {c: float(row[c]) for c in existing if pd.notna(row[c])}
            return max(scores, key=scores.get) if scores else 'urban'
        except:
            return 'urban'
    std = pd.DataFrame()
    std['name']        = df['city'].astype(str).str.strip()
    std['country']     = df['country'].astype(str).str.strip()
    std['continent']   = df['region'].astype(str).str.strip() if 'region' in df.columns else ''
    std['state']       = ''
    std['city']        = df['city'].astype(str).str.strip()
    std['type']        = df.apply(get_top_cat, axis=1)
    std['rating']      = None
    std['description'] = df['short_description'].astype(str).str[:200] if 'short_description' in df.columns else ''
    std['source']      = 'cities'
    frames.append(std)
    print(f"  cities_data.csv: {len(std)} records")
except Exception as e:
    print(f"  cities_data.csv skipped: {e}")

# ─── 4. POI_DATA.CSV (chunked) ────────────────────────────────────────────────
try:
    poi_frames = []
    for chunk in pd.read_csv("poi_data.csv", chunksize=5000, low_memory=False):
        std = pd.DataFrame()
        std['name']        = chunk['name'].astype(str).str.strip()
        std['country']     = ''
        std['continent']   = ''
        std['state']       = ''
        std['city']        = ''
        std['type']        = chunk['categories'].astype(str).str.split(';').str[0].str.strip().str.lower() if 'categories' in chunk.columns else 'general'
        std['rating']      = None
        std['description'] = chunk['categories'].astype(str).str[:150] if 'categories' in chunk.columns else ''
        std['source']      = 'poi'
        poi_frames.append(std)
    poi_df = pd.concat(poi_frames, ignore_index=True)
    poi_df = poi_df[poi_df['name'].str.strip() != ''].head(10000)
    frames.append(poi_df)
    print(f"  poi_data.csv: {len(poi_df)} records")
except Exception as e:
    print(f"  poi_data.csv skipped: {e}")

# ─── MERGE ────────────────────────────────────────────────────────────────────
final_df = pd.concat(frames, ignore_index=True)
final_df = final_df[final_df['name'].str.len() > 2]  # remove junk names
final_df.drop_duplicates(subset=['name', 'country'], keep='first', inplace=True)
final_df.reset_index(drop=True, inplace=True)
final_df.to_csv("final_dataset.csv", index=False)
print(f"\nDone! Total: {len(final_df)} records saved to final_dataset.csv")