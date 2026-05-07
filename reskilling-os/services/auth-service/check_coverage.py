import json

try:
    with open('coverage.json', 'r') as f:
        data = json.load(f)
    print('Overall Coverage:', data['totals']['percent_covered_display'], '%')
    print('-' * 40)
    for filename, file_data in data['files'].items():
        missing = file_data['missing_lines']
        if missing:
            print(f"{filename}: {file_data['summary']['percent_covered_display']}%")
            print(f"  Missing lines: {missing}")
except Exception as e:
    print("Error parsing coverage:", e)
