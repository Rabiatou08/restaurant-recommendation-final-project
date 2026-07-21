with open('src/App.tsx', 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if 'setSelectedRestaurantId' in line:
            print(f'Line {i+1}: {line.strip()}')
