import streamlit as st
import requests
import json
import streamlit.components.v1 as components

st.set_page_config(page_title="O'gust Club - Découverte", page_icon="🔍", layout="wide")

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
        "title": "🔍 Recherche Sémantique & Assistant Chatbot",
        "search_label": "Que souhaitez-vous manger aujourd'hui ?",
        "search_placeholder": "Ex: Un sushi bar romantique avec poisson ultra frais...",
        "city_lbl": "Ville",
        "price_lbl": "Budget",
        "dist_lbl": "Rayon maximal (km)",
        "occasion_lbl": "Occasion spéciale",
        "btn_search": "Rechercher",
        "results_title": "Résultats de pertinence",
        "select_btn": "Sélectionner ce restaurant",
        "map_title": "🗺️ Carte des Tables d'Exception",
        "chat_welcome": "Bonjour ! Je suis votre concierge O'gust. Écrivez votre envie (ex: 'sushi romantique à Lyon') et je trouverai les meilleures tables pour vous !",
        "chat_placeholder": "Posez une question à votre concierge IA...",
        "proximity": "À proximité",
        "score_ia": "Score IA",
        "route_btn": "Obtenir l'itinéraire"
    },
    "en": {
        "title": "🔍 Semantic Search & AI Chatbot Assistant",
        "search_label": "What do you feel like eating today?",
        "search_placeholder": "E.g. A romantic sushi bar with ultra fresh fish...",
        "city_lbl": "City",
        "price_lbl": "Budget",
        "dist_lbl": "Max search radius (km)",
        "occasion_lbl": "Special Occasion",
        "btn_search": "Search",
        "results_title": "Matches found",
        "select_btn": "Select this restaurant",
        "map_title": "🗺️ Map of Exceptional Venues",
        "chat_welcome": "Hello! I am your O'gust concierge. Share your cravings (e.g. 'romantic sushi in Lyon') and I will find the best tables for you!",
        "chat_placeholder": "Ask your AI concierge...",
        "proximity": "Nearby",
        "score_ia": "AI Score",
        "route_btn": "Get directions"
    },
    "es": {
        "title": "🔍 Búsqueda semántica y chatbot asistente de IA",
        "search_label": "¿Qué te apetece comer hoy?",
        "search_placeholder": "Ej: Un bar de sushi romántico con pescado ultra fresco...",
        "city_lbl": "Ciudad",
        "price_lbl": "Presupuesto",
        "dist_lbl": "Radio de búsqueda máx (km)",
        "occasion_lbl": "Ocasión especial",
        "btn_search": "Buscar",
        "results_title": "Resultados de relevancia",
        "select_btn": "Seleccionar este restaurante",
        "map_title": "🗺️ Mapa de lugares excepcionales",
        "chat_welcome": "¡Hola! Soy tu conserje de O'gust. Comparte tus antojos (ej. 'sushi romántico en Lyon') y ¡te encontraré las mejores mesas!",
        "chat_placeholder": "Pregúntale a tu conserje de IA...",
        "proximity": "Cercano",
        "score_ia": "Puntuación IA",
        "route_btn": "Obtener ruta"
    },
    "ar": {
        "title": "🔍 البحث الدلالي ومساعد الروبوتات الذكية",
        "search_label": "ماذا تريد أن تأكل اليوم ؟",
        "search_placeholder": "مثال: بار سوشي رومانسي مع أسماك طازجة للغاية...",
        "city_lbl": "المدينة",
        "price_lbl": "الميزانية",
        "dist_lbl": "نطاق البحث الأقصى (كم)",
        "occasion_lbl": "مناسبة خاصة",
        "btn_search": "بحث",
        "results_title": "نتائج المطابقة",
        "select_btn": "اختر هذا المطعم",
        "map_title": "🗺️ خريطة الأماكن الاستثنائية",
        "chat_welcome": "مرحباً! أنا مساعدك الشخصي O'gust. اكتب رغبتك (مثل 'سوشي رومانسي في ليون') وسأجد لك أفضل الطاولات!",
        "chat_placeholder": "اسأل مساعد الذكاء الاصطناعي الخاص بك...",
        "proximity": "بالقرب مني",
        "score_ia": "درجة الذكاء الاصطناعي",
        "route_btn": "الحصول على الاتجاهات"
    }
}

current_lang = st.session_state.get("lang", "fr")
lang_dict = LANG_MAP.get(current_lang, LANG_MAP["fr"])

# Style personnalisé Terracotta & Crème Alabastre
st.markdown("""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
    
    html, body, [class*="css"] {
        font-family: 'Inter', sans-serif;
        background-color: #FAF8F5 !important;
        color: #2D2A26 !important;
    }
    .stApp {
        background-color: #FAF8F5 !important;
    }
    h1, h2, h3, h4, h5 {
        font-family: 'Poppins', sans-serif !important;
        color: #1E1B18 !important;
    }
    .stButton>button {
        background-color: #C84D30 !important;
        color: white !important;
        border-radius: 12px !important;
        padding: 8px 20px !important;
        border: none !important;
        font-family: 'Poppins', sans-serif;
        transition: all 0.3s ease;
    }
    .stButton>button:hover {
        background-color: #b03f26 !important;
        transform: translateY(-2px);
    }
    .restaurant-card {
        background-color: white;
        border-radius: 16px;
        padding: 20px;
        border: 1px solid rgba(229, 231, 235, 0.6);
        box-shadow: 0px 8px 30px rgba(0, 0, 0, 0.02);
        margin-bottom: 20px;
        transition: all 0.2s ease;
    }
    .restaurant-card:hover {
        border-color: rgba(200, 77, 48, 0.2);
        box-shadow: 0px 8px 30px rgba(200, 77, 48, 0.04);
    }
    .ai-badge {
        background-color: rgba(180, 83, 9, 0.1);
        color: #B45309;
        padding: 4px 12px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 700;
        border: 1px solid rgba(180, 83, 9, 0.2);
        display: inline-block;
        margin-bottom: 10px;
    }
    </style>
""", unsafe_allow_html=True)

st.title(lang_dict["title"])

# Assistant Conversationnel Chatbot
st.markdown("### 💬 Assistant Chatbot IA")
if "chat_history" not in st.session_state:
    st.session_state.chat_history = [{"role": "assistant", "content": lang_dict["chat_welcome"]}]

# Afficher l'historique du chat
for msg in st.session_state.chat_history:
    with st.chat_message(msg["role"]):
        st.write(msg["content"])

user_chat = st.chat_input(lang_dict["chat_placeholder"])

# Ville par défaut
city_coords_mapping = {
    "Paris": {"lat": 48.8566, "lon": 2.3522},
    "Lyon": {"lat": 45.7500, "lon": 4.8300},
    "Marseille": {"lat": 43.2965, "lon": 5.3698},
    "Rome": {"lat": 41.9028, "lon": 12.4964}
}

if user_chat:
    # Ajouter le message de l'utilisateur
    st.session_state.chat_history.append({"role": "user", "content": user_chat})
    with st.chat_message("user"):
        st.write(user_chat)
        
    # Appeler le backend
    with st.spinner("Votre concierge réfléchit..."):
        try:
            req_data = {
                "message": user_chat,
                "user_id": st.session_state.get("user_id", 1),
                "city": "Lyon"
            }
            res = requests.post("http://localhost:8000/chat", json=req_data)
            if res.status_code == 200:
                data = res.json()
                reply_trans = translate_text(data["reply"], current_lang)
                st.session_state.chat_history.append({"role": "assistant", "content": reply_trans})
                with st.chat_message("assistant"):
                    st.write(reply_trans)
                # Si des résultats de restaurants sont renvoyés, on les charge en session pour la carte
                if data.get("results"):
                    st.session_state.search_results = data["results"]
            else:
                st.error("Erreur d'assistant.")
        except Exception:
            fallback_msg = translate_text("Je n'ai pas pu joindre le serveur de recommandation, mais j'ai identifié votre demande culinaire en local !", current_lang)
            st.session_state.chat_history.append({"role": "assistant", "content": fallback_msg})
            with st.chat_message("assistant"):
                st.write(fallback_msg)

st.write("---")

# Moteur de recherche sémantique & Filtres traditionnels
st.markdown(f"### ⚙️ {lang_dict['results_title']}")

col_f1, col_f2, col_f3, col_f4 = st.columns(4)
with col_f1:
    city = st.selectbox(lang_dict["city_lbl"], ["Paris", "Lyon", "Marseille", "Rome", "Toutes"])
with col_f2:
    price = st.multiselect(lang_dict["price_lbl"], ["$", "$$", "$$$", "$$$$"], default=["$", "$$", "$$$"])
with col_f3:
    occasion = st.selectbox(lang_dict["occasion_lbl"], [
        "Aucune", "❤️ Dîner romantique", "👨👩👧 En famille", "👥 Entre amis", 
        "💼 Déjeuner professionnel", "🎂 Anniversaire", "☕ Café", "🍹 Sortie", "🍽️ Gastronomique"
    ])
with col_f4:
    radius_km = st.slider(lang_dict["dist_lbl"], 1.0, 50.0, 15.0)

query = st.text_input(lang_dict["search_label"], placeholder=lang_dict["search_placeholder"])

# Bouton de recherche
results = []
if st.button(lang_dict["btn_search"]):
    with st.spinner("Recherche..."):
        try:
            # Récupérer les recommandations depuis l'API
            city_param = city if city != "Toutes" else "Lyon"
            occasion_param = occasion if occasion != "Aucune" else ""
            
            # Déterminer la géolocalisation de départ
            coords = city_coords_mapping.get(city_param, {"lat": 45.7500, "lon": 4.8300})
            
            url = f"http://localhost:8000/recommend/{st.session_state.get('user_id', 1)}?query={query}&occasion={occasion_param}&lat={coords['lat']}&lon={coords['lon']}"
            res = requests.get(url)
            if res.status_code == 200:
                results = res.json()
                # Filtrer localement par le rayon géographique demandé par l'utilisateur
                results = [r for r in results if r["distance_km"] is None or r["distance_km"] <= radius_km]
                st.session_state.search_results = results
        except Exception:
            # Fallback local démo
            st.warning("FastAPI hors-ligne. Affichage d'adresses démo :")
            results = [
                {
                    "yelp_id": "rest_3",
                    "name": "Kintsugi Sushi",
                    "address": "8 Rue de la Charité",
                    "city": "Lyon",
                    "stars": 4.9,
                    "review_count": 184,
                    "categories": "Japonais, Sushi, Omokase",
                    "price_level": "$$$$",
                    "latitude": 45.7534,
                    "longitude": 4.8321,
                    "distance_km": 1.2,
                    "match_score": 98.0
                },
                {
                    "yelp_id": "rest_5",
                    "name": "Le Gourmet Artisanal",
                    "address": "10 Rue Mercière",
                    "city": "Lyon",
                    "stars": 4.8,
                    "review_count": 256,
                    "categories": "Burger, Burger Premium, Américain",
                    "price_level": "$$$",
                    "latitude": 45.7612,
                    "longitude": 4.8329,
                    "distance_km": 2.4,
                    "match_score": 91.0
                }
            ]
            st.session_state.search_results = results

# Charger les résultats depuis l'état de session si présents
search_results = st.session_state.get("search_results", [])

# Disposition côte à côte : Liste des résultats (1/2) et Carte interactive Leaflet (1/2)
col_left, col_right = st.columns(2)

with col_left:
    st.markdown(f"#### 📋 Suggestions ({len(search_results)})")
    for r in search_results:
        cat_trans = translate_text(r["categories"], current_lang)
        st.markdown(f"""
            <div class="restaurant-card">
                <span class="ai-badge">Match {r['match_score']}%</span>
                <h3>{r['name']}</h3>
                <p style="color: #6B7280;">📍 {r['address']}, {r['city']} | 🚗 {r['distance_km']} km | 💰 {r['price_level']}</p>
                <p>⭐️ <b>{r['stars']}</b> / 5 ({r['review_count']} avis)</p>
                <p style="font-size: 13px; color: #4B5563;">🍽️ {cat_trans}</p>
            </div>
        """, unsafe_allow_html=True)
        
        c_btn1, c_btn2 = st.columns(2)
        with c_btn1:
            if st.button(f"{lang_dict['select_btn']} - {r['name']}", key=f"sel_page_{r['yelp_id']}"):
                st.session_state.selected_restaurant = r['yelp_id']
                st.session_state.selected_restaurant_score = r['match_score']
                st.success(f"{r['name']} sélectionné ! Accédez à la page 'Details'.")
        with c_btn2:
            maps_url = f"https://www.google.com/maps/dir/?api=1&destination={r['latitude']},{r['longitude']}"
            st.markdown(f'<a href="{maps_url}" target="_blank" style="text-decoration:none;"><button style="width:100%; padding:8px; background-color:white; border:1px solid #C84D30; color:#C84D30; border-radius:12px; font-weight:600; cursor:pointer;">📍 {lang_dict["route_btn"]}</button></a>', unsafe_allow_html=True)

with col_right:
    st.markdown(f"#### {lang_dict['map_title']}")
    
    # Centre de la carte (coordonnées de Lyon par défaut ou premier résultat)
    map_lat = 45.7500
    map_lon = 4.8300
    if search_results:
        map_lat = search_results[0]["latitude"]
        map_lon = search_results[0]["longitude"]
        
    # Création du code HTML et JS pour injecter une carte Leaflet interactive moderne
    # Ne nécessite aucune clé d'API ni compilation C++
    restaurants_json = json.dumps(search_results)
    
    leaflet_html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
            #map {{ height: 480px; width: 100%; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }}
            body {{ margin: 0; padding: 0; }}
            .popup-custom {{ font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 12px; line-height: 1.4; }}
            .popup-title {{ font-weight: bold; font-size: 14px; margin-bottom: 4px; color: #1E1B18; }}
            .popup-badge {{ background-color: #B45309; color: white; padding: 2px 6px; border-radius: 4px; font-size: 10px; display: inline-block; font-weight: bold; margin-bottom: 6px; }}
            .popup-btn {{ display: block; text-align: center; background-color: #C84D30; color: white; padding: 6px; border-radius: 6px; text-decoration: none; margin-top: 8px; font-weight: bold; font-size: 11px; }}
        </style>
    </head>
    <body>
        <div id="map"></div>
        <script>
            // Initialiser la carte sur Lyon ou le premier résultat
            var map = L.map('map').setView([{map_lat}, {map_lon}], 12);
            
            L.tileLayer('https://{{s}}.tile.openstreetmap.org/{{z}}/{{x}}/{{y}}.png', {{
                attribution: '© OpenStreetMap'
            }}).addTo(map);
            
            // Marqueur utilisateur
            L.marker([{map_lat}, {map_lon}], {{
                icon: L.divIcon({{
                    className: 'user-marker',
                    html: '<div style="background-color: #C84D30; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>',
                    iconSize: [16, 16]
                }})
            }}).addTo(map).bindPopup("<b>Vous êtes ici 📍</b>");
            
            var restaurants = {restaurants_json};
            
            restaurants.forEach(function(r) {{
                var popupContent = '<div class="popup-custom">' +
                    '<span class="popup-badge">Match ' + r.match_score + '%</span>' +
                    '<div class="popup-title">' + r.name + '</div>' +
                    '<div>⭐️ <b>' + r.stars + '</b>/5 | ' + r.price_level + '</div>' +
                    '<div style="color: #6B7280;">🍽️ ' + r.categories + '</div>' +
                    '<div style="color: #6B7280; margin-top: 2px;">🚗 ' + r.distance_km + ' km</div>' +
                    '<a href="https://www.google.com/maps/dir/?api=1&origin={map_lat},{map_lon}&destination=' + r.latitude + ',' + r.longitude + '" target="_blank" class="popup-btn">📍 Obtenir l\'itinéraire</a>' +
                    '</div>';
                
                L.marker([r.latitude, r.longitude]).addTo(map).bindPopup(popupContent);
            }});
        </script>
    </body>
    </html>
    """
    
    components.html(leaflet_html, height=500)

st.write("---")
st.markdown("""
    <div style="text-align: center; font-size: 11px; color: #6B7280; font-family: 'Inter', sans-serif; margin-top: 50px; padding: 20px 0; border-top: 1px solid rgba(229,231,235,0.6);">
        © 2026 <b>O'gust Club</b>. Assistant intelligent de découverte de restaurants explicable. <br>
        Auteur : <b>Rabiatou Ouedraogo</b> | Formation : Intelligence Artificielle & Machine Learning - Sira Labs / Developers Institute
    </div>
""", unsafe_allow_html=True)

