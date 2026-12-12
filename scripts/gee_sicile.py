# Images sans nuages de la Sicile pour l'acte II (comparateur avant / après), via Google Earth Engine.
# Connexion : gcloud auth application-default login --scopes=https://www.googleapis.com/auth/earthengine,https://www.googleapis.com/auth/cloud-platform
# Usage : EE_PROJECT=<projet Google Cloud> python gee_sicile.py app/img   (pip install earthengine-api)
import ee, google.auth, urllib.request, sys, os
cred, _ = google.auth.default(scopes=['https://www.googleapis.com/auth/earthengine','https://www.googleapis.com/auth/cloud-platform'])
ee.Initialize(credentials=cred, project=os.environ['EE_PROJECT'])
OUT = sys.argv[1]
# cadre de la Sicile au format du comparateur (1600 × 808)
region = ee.Geometry.Rectangle([11.75, 36.55, 16.25, 38.40], None, False)
csp = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED')
def composite(d0, d1):
    col = (ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(region).filterDate(d0, d1)
           .linkCollection(csp, ['cs_cdf'])
           .map(lambda im: im.updateMask(im.select('cs_cdf').gte(0.6))))
    print(d0, d1, 'images :', col.size().getInfo())
    return col.median().select(['B4', 'B3', 'B2'])
vis = {'min': 0, 'max': 2600, 'gamma': 1.15}
for nom, d0, d1 in [('sicile_2023', '2022-12-15', '2023-02-01'), ('sicile_2024', '2023-12-15', '2024-02-01')]:
    img = composite(d0, d1).visualize(**vis)
    # mer et zones sans donnée : fond sombre uniforme
    img = ee.Image.rgb(8, 22, 40).visualize(min=0, max=255).blend(img)
    url = img.getThumbURL({'region': region, 'dimensions': '1600x808', 'crs': 'EPSG:3857', 'format': 'jpg'})
    if os.path.exists(f'{OUT}/{nom}.jpg'): print('déjà', nom); continue
    urllib.request.urlretrieve(url, f'{OUT}/{nom}.jpg')
    print('ok', nom)
