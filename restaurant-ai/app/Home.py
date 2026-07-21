import streamlit as st
import os
import requests
import base64

# Configuration de la page
st.set_page_config(
    page_title="O'gust Club - Conciergerie",
    page_icon="🍽️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Gestion du changement de sélection via les paramètres de requête URL
if "select" in st.query_params:
    selected_id = st.query_params["select"]
    st.session_state.selected_restaurant = selected_id
    st.session_state.selected_restaurant_score = 94.0  # Valeur par défaut
    st.query_params.clear()
    st.success("Restaurant chargé avec succès ! Ouvrez l'onglet 'Details' dans la barre latérale.")

# Traduction dynamique via l'API
def translate_text(text: str, target_lang: str) -> str:
    if not text or target_lang == "fr":
        return text
    try:
        response = requests.post("http://localhost:8000/translate", json={"text": text, "target_lang": target_lang})
        if response.status_code == 200:
            return response.json().get("translated_text", text)
    except Exception:
        pass
    return text

# Dictionnaire de traduction locale
LANG_MAP = {
    "fr": {
        "welcome": "Bonjour",
        "intro": "bienvenue dans votre concierge gastronomique intelligent.",
        "categories": "RECHERCHE RAPIDE PAR SPÉCIALITÉ",
        "recommended": "Table vedette sur mesure",
        "trends": "Tendances du moment",
        "desc_btn": "Découvrir la table",
        "search_btn": "Trouver des tables",
        "tagline": "CONCIERGERIE GASTRONOMIQUE"
    },
    "en": {
        "welcome": "Hello",
        "intro": "welcome to your smart gourmet concierge.",
        "categories": "QUICK SEARCH BY SPECIALTY",
        "recommended": "Custom Featured Table",
        "trends": "Trends of the moment",
        "desc_btn": "Discover the table",
        "search_btn": "Find tables",
        "tagline": "GASTRONOMIC CONCIERGE"
    },
    "es": {
        "welcome": "Hola",
        "intro": "bienvenido a tu conserje gourmet inteligente.",
        "categories": "BÚSQUEDA RÁPIDA POR ESPECIALIDAD",
        "recommended": "Mesa destacada a medida",
        "trends": "Tendencias del momento",
        "desc_btn": "Descubrir la mesa",
        "search_btn": "Buscar mesas",
        "tagline": "CONSERJERÍA GASTRONÓMICA"
    },
    "ar": {
        "welcome": "مرحباً",
        "intro": "مرحبًا بك في خدمة المساعد الشخصي الذواقة الذكي الخاص بك.",
        "categories": "بحث سريع حسب التخصص",
        "recommended": "طاولة مميزة مخصصة",
        "trends": "الاتجاهات الحالية",
        "desc_btn": "اكتشف الطاولة",
        "search_btn": "البحث عن طاولات",
        "tagline": "خدمات الكونسيرج الذواقة"
    }
}

# Configuration de la langue dans la session
lang_options = {"fr": "Français", "en": "English", "es": "Español", "ar": "العربية"}
if "lang" not in st.session_state:
    st.session_state.lang = "fr"

# Selecteur de langue dans la barre latérale
st.sidebar.markdown("### 🌐 Langue / Language")
selected_lang_name = st.sidebar.selectbox("Sélectionner la langue", list(lang_options.values()), index=list(lang_options.keys()).index(st.session_state.lang), label_visibility="collapsed")
st.session_state.lang = list(lang_options.keys())[list(lang_options.values()).index(selected_lang_name)]

current_lang = st.session_state.lang
lang_dict = LANG_MAP.get(current_lang, LANG_MAP["fr"])

# Récupération et conversion du logo O'gust Club en base64 pour intégration robuste
logo_base64 = ""
brain_dir = r"C:\Users\ouedr\Desktop\o'gust\assets"
logo_path = os.path.join(brain_dir, "logo.png")
if not os.path.exists(logo_path):
    # Chemin alternatif de l'artifact
    logo_path = r"C:\Users\ouedr\.gemini\antigravity-ide\brain\42398bbd-dd59-4e8d-b4ef-4f22e627a460\ogust_logo_1784153834190.png"

try:
    if os.path.exists(logo_path):
        with open(logo_path, "rb") as img_file:
            encoded = base64.b64encode(img_file.read()).decode()
            logo_base64 = f"data:image/png;base64,{encoded}"
except Exception:
    pass

if not logo_base64:
    # Fallback icône élégante
    logo_base64 = "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=120&q=80"

# Injection du CSS de réplication de la maquette O'gust
st.markdown(f"""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
    
    html, body, [class*="css"] {{
        font-family: 'Inter', sans-serif;
        background-color: #FAF8F5 !important;
        color: #2D2A26 !important;
    }}
    
    .stApp {{
        background-color: #FAF8F5 !important;
    }}
    
    /* En-tête personnalisé O'gust */
    .ogust-header {{
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0 20px 0;
        border-bottom: 1px solid rgba(229, 231, 235, 0.8);
        margin-bottom: 25px;
        font-family: 'Poppins', sans-serif;
    }}
    
    .header-left {{
        display: flex;
        align-items: center;
        gap: 14px;
    }}
    
    .header-logo {{
        width: 44px;
        height: 44px;
        border-radius: 8px;
        object-fit: cover;
    }}
    
    .header-title {{
        font-size: 22px;
        font-weight: 700;
        color: #1E1B18;
        margin: 0;
        line-height: 1.1;
        display: flex;
        align-items: center;
    }}
    
    .header-badge {{
        background-color: #FDF2F0;
        color: #C84D30;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 4px;
        border: 1px solid rgba(200, 77, 48, 0.2);
        margin-left: 8px;
        text-transform: uppercase;
    }}
    
    .header-tagline {{
        font-size: 9px;
        color: #8B5E3C;
        font-weight: 600;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        margin-top: 3px;
    }}
    
    .header-right {{
        display: flex;
        align-items: center;
        gap: 15px;
    }}
    
    .user-info {{
        text-align: right;
        font-family: 'Inter', sans-serif;
    }}
    
    .user-name {{
        font-size: 14px;
        font-weight: 700;
        color: #1E1B18;
        margin: 0;
    }}
    
    .user-meta {{
        font-size: 11px;
        color: #8B5E3C;
        margin: 0;
    }}
    
    .user-avatar {{
        width: 36px;
        height: 36px;
        background-color: #FCE8E6;
        color: #C84D30;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 12px;
        border: 1px solid rgba(200, 77, 48, 0.1);
    }}
    
    /* Pilules de catégories */
    .category-pills {{
        display: flex;
        gap: 10px;
        margin-bottom: 30px;
        overflow-x: auto;
        padding-bottom: 5px;
    }}
    
    .category-pill {{
        background-color: white;
        border: 1px solid rgba(229, 231, 235, 0.8);
        border-radius: 9999px;
        padding: 8px 18px;
        font-size: 13px;
        color: #4B5563;
        font-weight: 500;
        transition: all 0.2s;
        white-space: nowrap;
    }}
    
    .category-pill:hover {{
        border-color: #C84D30;
        color: #C84D30;
        box-shadow: 0 4px 12px rgba(200, 77, 48, 0.05);
    }}
    
    /* Titre de section */
    .section-title {{
        font-family: 'Poppins', sans-serif;
        font-size: 15px;
        font-weight: 700;
        color: #1E1B18;
        margin-bottom: 15px;
        display: flex;
        align-items: center;
        gap: 8px;
    }}
    
    /* Table Vedette Card */
    .vedette-card {{
        background-color: white;
        border-radius: 16px;
        border: 1px solid rgba(229, 231, 235, 0.6);
        display: flex;
        overflow: hidden;
        height: 330px;
        box-shadow: 0px 8px 30px rgba(0, 0, 0, 0.015);
        transition: all 0.3s ease;
        text-decoration: none;
        color: inherit !important;
    }}
    
    .vedette-card:hover {{
        transform: translateY(-4px);
        box-shadow: 0px 12px 40px rgba(200, 77, 48, 0.05);
        border-color: rgba(200, 77, 48, 0.15);
    }}
    
    .vedette-img-wrapper {{
        flex: 1.2;
        position: relative;
        overflow: hidden;
        height: 100%;
    }}
    
    .vedette-img {{
        width: 100%;
        height: 100%;
        object-fit: cover;
    }}
    
    .vedette-badge {{
        position: absolute;
        top: 15px;
        left: 15px;
        background-color: rgba(255, 255, 255, 0.95);
        color: #C84D30;
        font-size: 11px;
        font-weight: 700;
        padding: 5px 12px;
        border-radius: 9999px;
        border: 1px solid rgba(200, 77, 48, 0.2);
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
    }}
    
    .vedette-content {{
        flex: 1;
        padding: 25px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
    }}
    
    .vedette-header {{
        display: flex;
        justify-content: space-between;
        align-items: center;
    }}
    
    .vedette-category {{
        font-size: 10px;
        font-weight: 700;
        color: #8B5E3C;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        background-color: #FAF8F5;
        padding: 3px 8px;
        border-radius: 4px;
        border: 1px solid rgba(139, 94, 60, 0.1);
    }}
    
    .vedette-heart {{
        color: #C84D30;
        font-size: 18px;
    }}
    
    .vedette-title {{
        font-size: 20px;
        font-weight: 700;
        color: #1E1B18;
        margin: 8px 0 4px 0;
        font-family: 'Poppins', sans-serif;
    }}
    
    .vedette-address {{
        font-size: 12px;
        color: #6B7280;
        margin-bottom: 12px;
    }}
    
    .vedette-quote {{
        font-style: italic;
        font-size: 12.5px;
        color: #4B5563;
        line-height: 1.5;
        margin: 0 0 15px 0;
        border-left: 3px solid #C84D30;
        padding-left: 10px;
    }}
    
    .vedette-link {{
        display: inline-block;
        background-color: #C84D30;
        color: white !important;
        text-decoration: none;
        padding: 8px 16px;
        border-radius: 8px;
        font-size: 12.5px;
        font-weight: 600;
        text-align: center;
        transition: background-color 0.2s;
        border: none;
    }}
    
    .vedette-link:hover {{
        background-color: #b03f26;
    }}
    
    /* Trend Row Card */
    .trend-card {{
        background-color: white;
        border-radius: 12px;
        border: 1px solid rgba(229, 231, 235, 0.6);
        padding: 12px;
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 12px;
        box-shadow: 0px 4px 15px rgba(0, 0, 0, 0.01);
        transition: all 0.3s ease;
        text-decoration: none;
        color: inherit !important;
    }}
    
    .trend-card:hover {{
        transform: translateY(-2px);
        box-shadow: 0px 8px 25px rgba(200, 77, 48, 0.04);
        border-color: rgba(200, 77, 48, 0.1);
    }}
    
    .trend-img {{
        width: 65px;
        height: 65px;
        border-radius: 8px;
        object-fit: cover;
    }}
    
    .trend-info {{
        flex: 1;
        display: flex;
        flex-direction: column;
    }}
    
    .trend-info-top {{
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2px;
    }}
    
    .trend-category {{
        font-size: 9px;
        font-weight: 700;
        color: #8B5E3C;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }}
    
    .trend-affinity {{
        background-color: #FFFBEB;
        color: #B45309;
        font-size: 9.5px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 4px;
        border: 1px solid rgba(180, 83, 9, 0.1);
    }}
    
    .trend-name {{
        font-size: 14px;
        font-weight: 700;
        color: #1E1B18;
        margin: 0 0 1px 0;
        font-family: 'Poppins', sans-serif;
    }}
    
    .trend-address {{
        font-size: 11.5px;
        color: #6B7280;
        margin-bottom: 4px;
    }}
    
    .trend-stats {{
        display: flex;
        align-items: center;
        gap: 15px;
        font-size: 11.5px;
        color: #4B5563;
        font-weight: 600;
    }}
    
    .trend-rating {{
        color: #B45309;
        display: flex;
        align-items: center;
        gap: 3px;
    }}
    
    .trend-price {{
        color: #6B7280;
    }}
    
    .trend-distance {{
        color: #C84D30;
    }}
    </style>
""", unsafe_allow_html=True)

# Affichage de l'en-tête O'gust Club Mockup
st.markdown(f"""
    <div class="ogust-header">
        <div class="header-left">
            <img class="header-logo" src="{logo_base64}" />
            <div class="header-title-container">
                <h2 class="header-title">O'gust <span class="header-badge">CLUB</span></h2>
                <div class="header-tagline">{lang_dict["tagline"]}</div>
            </div>
        </div>
        <div class="header-right">
            <div class="user-info">
                <div class="user-name">Rabiatou</div>
                <div class="user-meta">Lyon • $$$</div>
            </div>
            <div class="user-avatar">RO</div>
        </div>
    </div>
""", unsafe_allow_html=True)

# Pilules de catégories
st.markdown(f"""
    <div class="category-pills">
        <span class="category-pill">Italien</span>
        <span class="category-pill">Japonais</span>
        <span class="category-pill">Bistro Français</span>
        <span class="category-pill">Burger Premium</span>
        <span class="category-pill">Américain</span>
        <span class="category-pill">Méditerranéen</span>
        <span class="category-pill">Végétarien</span>
    </div>
""", unsafe_allow_html=True)

# Chargement dynamique des restaurants depuis le backend
API_URL = "http://localhost:8000"
recs = []

try:
    response = requests.get(f"{API_URL}/recommend/1")
    if response.status_code == 200:
        recs = response.json()
except Exception:
    pass

# Données fallback calquées sur la maquette si l'API est indisponible
if not recs:
    recs = [
        {
            "yelp_id": "rest_3",
            "name": "Kintsugi Sushi",
            "address": "8 Rue de la Charité",
            "city": "Lyon",
            "stars": 4.9,
            "review_count": 184,
            "categories": "Japonais, Sushi, Omakase",
            "price_level": "$$$$",
            "distance_km": 1.2,
            "match_score": 78
        },
        {
            "yelp_id": "rest_5",
            "name": "Le Gourmet Artisanal",
            "address": "10 Rue Mercière",
            "city": "Lyon",
            "stars": 4.8,
            "review_count": 256,
            "categories": "Burger",
            "price_level": "$$",
            "distance_km": 1.3,
            "match_score": 57
        },
        {
            "yelp_id": "rest_10",
            "name": "Le Coq Hardi",
            "address": "12 Rue Saint-Jean",
            "city": "Lyon",
            "stars": 4.8,
            "review_count": 142,
            "categories": "Bistro Français",
            "price_level": "$$$$",
            "distance_km": 1.3,
            "match_score": 56
        },
        {
            "yelp_id": "rest_11",
            "name": "L'Étoile Verte",
            "address": "14 Rue de la République",
            "city": "Lyon",
            "stars": 4.5,
            "review_count": 89,
            "categories": "Végétarien",
            "price_level": "$$",
            "distance_km": 1.6,
            "match_score": 54
        }
    ]

# Mappage des images de couverture
def get_restaurant_cover_image(categories):
    cats = categories.lower()
    if "japonais" in cats or "sushi" in cats:
        return "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=400&q=80"
    elif "burger" in cats:
        return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80"
    elif "bistro" in cats or "français" in cats:
        return "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=400&q=80"
    elif "végétarien" in cats:
        return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80"
    return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80"

# 1. Traiter la Table Vedette (Premier élément)
vedette = recs[0]
vedette_img = get_restaurant_cover_image(vedette["categories"])
vedette_cats = translate_text(vedette["categories"].split(",")[0], current_lang)

# Citation représentative
vedette_quote = translate_text(
    "Le meilleur Omakase hors du Japon. Le poisson est d'une tendreté inimaginable, chaque pièce est un chef-d'œuvre de précision.",
    current_lang
)

# Rendu HTML pour la Table Vedette
featured_card_html = f"""
    <a href="/?select={vedette['yelp_id']}" target="_self" class="vedette-card">
        <div class="vedette-img-wrapper">
            <img class="vedette-img" src="{vedette_img}" />
            <div class="vedette-badge">✨ Recommandé IA • {vedette['match_score']}%</div>
        </div>
        <div class="vedette-content">
            <div class="vedette-header">
                <span class="vedette-category">{vedette_cats}</span>
                <span class="vedette-heart">❤️</span>
            </div>
            <div>
                <h3 class="vedette-title">{vedette['name']}</h3>
                <div class="vedette-address">📍 {vedette['address']}, {vedette['city']}</div>
                <p class="vedette-quote">"{vedette_quote}"</p>
            </div>
            <div style="text-align: right;">
                <span class="vedette-link">{lang_dict['desc_btn']}</span>
            </div>
        </div>
    </a>
"""

# 2. Traiter les Tendances du Moment (Les 3 suivants)
trends_html_list = []
for item in recs[1:4]:
    item_img = get_restaurant_cover_image(item["categories"])
    item_cats = translate_text(item["categories"].split(",")[0], current_lang)
    item_dist = f"{item['distance_km']:.1f} km" if item.get("distance_km") else "1.3 km"
    
    trends_html_list.append(f"""
        <a href="/?select={item['yelp_id']}" target="_self" class="trend-card">
            <img class="trend-img" src="{item_img}" />
            <div class="trend-info">
                <div class="trend-info-top">
                    <span class="trend-category">{item_cats}</span>
                    <span class="trend-affinity">{item['match_score']}% affinité</span>
                </div>
                <h4 class="trend-name">{item['name']}</h4>
                <div class="trend-address">{item['address']}</div>
                <div class="trend-stats">
                    <span class="trend-rating">★ {item['stars']}</span>
                    <span class="trend-price">{item['price_level']}</span>
                    <span class="trend-distance">{item_dist}</span>
                </div>
            </div>
        </a>
    """)

trends_html = "\n".join(trends_html_list)

# Layout principal en colonnes réplicatif
col_left, col_right = st.columns([1.4, 1.0])

with col_left:
    st.markdown(f'<div class="section-title">✨ {lang_dict["recommended"]}</div>', unsafe_allow_html=True)
    st.markdown(featured_card_html, unsafe_allow_html=True)

with col_right:
    st.markdown(f'<div class="section-title">🔥 {lang_dict["trends"]}</div>', unsafe_allow_html=True)
    st.markdown(trends_html, unsafe_allow_html=True)

st.write("---")

# Footer unifié
st.markdown("""
    <div style="text-align: center; font-size: 11px; color: #6B7280; font-family: 'Inter', sans-serif; margin-top: 50px; padding: 20px 0; border-top: 1px solid rgba(229,231,235,0.6);">
        © 2026 <b>O'gust Club</b>. Assistant intelligent de découverte de restaurants explicable. <br>
        Auteur : <b>Rabiatou Ouedraogo</b> | Formation : Intelligence Artificielle & Machine Learning - Sira Labs / Developers Institute
    </div>
""", unsafe_allow_html=True)
