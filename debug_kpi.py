with open('src/pages/kpi-analysis/KPIAnalysis.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add detailed logging after sessions are loaded
old_code = '''        const sessions = response.data.sessions;

        const avgTimeOp = sessions.reduce'''

new_code = '''        const sessions = response.data.sessions;

        console.log('========== 디버깅 정보 ==========');
        console.log('총 세션 수:', sessions.length);
        if (sessions.length > 0) {
          console.log('첫 번째 세션 volume:', sessions[0].volume);
          console.log('첫 번째 세션 actual_production_bottles:', sessions[0].actual_production_bottles);
          console.log('첫 번째 세션 total_quantity:', sessions[0].total_quantity);
          console.log('첫 번째 세션 performance_calculation:', sessions[0].performance_calculation);
        }
        console.log('================================');

        const avgTimeOp = sessions.reduce'''

content = content.replace(old_code, new_code)

with open('src/pages/kpi-analysis/KPIAnalysis.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('디버깅 로그 추가 완료')
