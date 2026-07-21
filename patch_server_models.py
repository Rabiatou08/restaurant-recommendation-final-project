import sys

def update_file():
    with open('server.ts', 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace all occurrences of gemini-3.5-flash with gemini-1.5-flash
    content = content.replace('gemini-3.5-flash', 'gemini-1.5-flash')

    # Replace fallback cities in explain
    content = content.replace('const city = userProfile?.city || "Lyon";', 'const city = userProfile?.city || "Abidjan";')
    content = content.replace('pour ${restaurant.review_count} avis Yelp.', 'pour ${restaurant.review_count} avis.')

    # Modify prompt for explain to be adapted to CI
    prompt_target = "Le ton doit être digne d'un grand guide gastronomique."
    prompt_replacement = "Le ton doit être digne d'un expert gastronomique ivoirien, chaleureux et recommandant les bonnes adresses locales (maquis ou restaurants)."
    content = content.replace(prompt_target, prompt_replacement)

    with open('server.ts', 'w', encoding='utf-8') as f:
        f.write(content)

    print('server.ts successfully updated with gemini-1.5-flash and Ivorian context.')

if __name__ == '__main__':
    update_file()
