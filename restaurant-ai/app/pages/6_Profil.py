import streamlit as st
import requests

st.set_page_config(page_title="O'gust Club - Profil", page_icon="👤", layout="wide")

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
        "title": "👤 Profil Utilisateur & Paramètres",
        "subtitle": "Gérez vos informations personnelles, vos catégories favorites et vos préférences d'alimentation.",
        "personal_title": "📋 Informations personnelles",
        "name_lbl": "Nom Complet",
        "email_lbl": "Adresse Email",
        "pwd_lbl": "Mot de Passe",
        "btn_save": "Enregistrer les modifications",
        "success_personal": "Informations personnelles mises à jour avec succès !",
        "pref_title": "🍔 Préférences gastronomiques",
        "pref_cats_lbl": "Vos catégories culinaires préférées",
        "budget_lbl": "Niveau de prix préféré",
        "dist_lbl": "Rayon de recherche maximal (km)",
        "btn_save_pref": "Mettre à jour mes préférences IA",
        "success_pref": "Préférences IA synchronisées !",
        "history_title": "🕒 Historique de vos Recherches Sémantiques",
        "no_history": "Aucun historique pour le moment.",
        "api_info": "Connectez l'API pour voir votre historique dynamique."
    },
    "en": {
        "title": "👤 User Profile & Settings",
        "subtitle": "Manage your personal information, favorite categories, and food preferences.",
        "personal_title": "📋 Personal Information",
        "name_lbl": "Full Name",
        "email_lbl": "Email Address",
        "pwd_lbl": "Password",
        "btn_save": "Save Changes",
        "success_personal": "Personal information updated successfully!",
        "pref_title": "🍔 Gastronomic Preferences",
        "pref_cats_lbl": "Your favorite food categories",
        "budget_lbl": "Preferred price level",
        "dist_lbl": "Maximum search radius (km)",
        "btn_save_pref": "Update my AI Preferences",
        "success_pref": "AI Preferences synchronized!",
        "history_title": "🕒 Semantic Search History",
        "no_history": "No history yet.",
        "api_info": "Connect the API to view your dynamic history."
    },
    "es": {
        "title": "👤 Perfil de usuario y configuración",
        "subtitle": "Administre su información personal, categorías favoritas y preferencias de alimentos.",
        "personal_title": "📋 Información personal",
        "name_lbl": "Nombre completo",
        "email_lbl": "Dirección de correo electrónico",
        "pwd_lbl": "Contraseña",
        "btn_save": "Guardar cambios",
        "success_personal": "¡Información personal actualizada con éxito!",
        "pref_title": "🍔 Preferencias gastronómicas",
        "pref_cats_lbl": "Tus categorías de comida favoritas",
        "budget_lbl": "Nivel de precio preferido",
        "dist_lbl": "Radio máximo de búsqueda (km)",
        "btn_save_pref": "Actualizar mis preferencias de IA",
        "success_pref": "¡Preferencias de IA sincronizadas!",
        "history_title": "🕒 Historial de búsqueda semántica",
        "no_history": "Sin historial por el momento.",
        "api_info": "Conecte la API para ver su historial dinámico."
    },
    "ar": {
        "title": "👤 ملف المستخدم والإعدادات",
        "subtitle": "إدارة معلوماتك الشخصية، وفئاتك المفضلة، وتفضيلات الطعام.",
        "personal_title": "📋 معلومات شخصية",
        "name_lbl": "الاسم الكامل",
        "email_lbl": "البريد الإلكتروني",
        "pwd_lbl": "كلمة المرور",
        "btn_save": "حفظ التغييرات",
        "success_personal": "تم تحديث المعلومات الشخصية بنجاح!",
        "pref_title": "🍔 تفضيلات الطعام",
        "pref_cats_lbl": "فئات الطعام المفضلة لديك",
        "budget_lbl": "مستوى السعر المفضل",
        "dist_lbl": "نطاق البحث الأقصى (كم)",
        "btn_save_pref": "تحديث تفضيلات الذكاء الاصطناعي الخاصة بي",
        "success_pref": "تمت مزامنة تفضيلات الذكاء الاصطناعي!",
        "history_title": "🕒 سجل البحث الدلالي",
        "no_history": "لا يوجد سجل حتى الآن.",
        "api_info": "قم بتوصيل واجهة برمجة التطبيقات لعرض سجلك الديناميكي."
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
    }
    </style>
""", unsafe_allow_html=True)

st.title(lang_dict["title"])
st.write(lang_dict["subtitle"])

API_URL = "http://localhost:8000"

if "user_name" not in st.session_state:
    st.session_state.user_name = "Rabiatou Ouedraogo"
    st.session_state.user_email = "rabiatou.ouedraogo@siralabs.com"

col1, col2 = st.columns(2)

with col1:
    st.markdown(f"### {lang_dict['personal_title']}")
    name = st.text_input(lang_dict["name_lbl"], value=st.session_state.user_name)
    email = st.text_input(lang_dict["email_lbl"], value=st.session_state.user_email)
    password = st.text_input(lang_dict["pwd_lbl"], value="********", type="password")
    
    if st.button(lang_dict["btn_save"]):
        st.session_state.user_name = name
        st.session_state.user_email = email
        st.success(lang_dict["success_personal"])

with col2:
    st.markdown(f"### {lang_dict['pref_title']}")
    
    # Traduire les catégories si besoin
    pref_cats = st.multiselect(
        lang_dict["pref_cats_lbl"],
        ["Italien", "Japonais", "Français", "Américain", "Bistronomie", "Grillades", "Végétarien", "Asiatique", "Fusion"],
        default=["Italien", "Japonais", "Bistronomie"]
    )
    
    preferred_budget = st.selectbox(
        lang_dict["budget_lbl"],
        ["$", "$$", "$$$", "$$$$"],
        index=2
    )
    
    max_dist = st.slider(
        lang_dict["dist_lbl"],
        1, 50, 15
    )
    
    if st.button(lang_dict["btn_save_pref"]):
        st.success(lang_dict["success_pref"])

st.write("---")

st.markdown(f"### {lang_dict['history_title']}")
try:
    response = requests.get(f"{API_URL}/history/{st.session_state.get('user_id', 1)}")
    if response.status_code == 200:
        history = response.json()
        if not history:
            st.info(lang_dict["no_history"])
        else:
            for h in history:
                st.write(f"- 🔍 **\"{h['query']}\"** - {h['created_at']}")
    else:
        st.info(lang_dict["api_info"])
except Exception:
    st.write(f"- 🔍 *\"{translate_text('Un burger gourmand avec frites croustillantes', current_lang)}\"* (Il y a 2 heures)")
    st.write(f"- 🔍 *\"{translate_text('Sushi traditionnel haut de gamme à Lyon', current_lang)}\"* (Hier)")
    st.write(f"- 🔍 *\"{translate_text('Restaurant calme et romantique avec terrasse', current_lang)}\"* (Il y a 3 jours)")

st.write("---")
st.markdown("""
    <div style="text-align: center; font-size: 11px; color: #6B7280; font-family: 'Inter', sans-serif; margin-top: 50px; padding: 20px 0; border-top: 1px solid rgba(229,231,235,0.6);">
        © 2026 <b>O'gust Club</b>. Assistant intelligent de découverte de restaurants explicable. <br>
        Auteur : <b>Rabiatou Ouedraogo</b> | Formation : Intelligence Artificielle & Machine Learning - Sira Labs / Developers Institute
    </div>
""", unsafe_allow_html=True)

