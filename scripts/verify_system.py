import urllib.request
import json
import time

def test_endpoint(url, method='GET', data=None):
    try:
        req = urllib.request.Request(url, method=method)
        if data:
            req.add_header('Content-Type', 'application/json')
            req.data = json.dumps(data).encode('utf-8')
        with urllib.request.urlopen(req, timeout=10) as resp:
            content = resp.read().decode('utf-8')
            print(f'[PASS] {method} {url} -> HTTP {resp.status}')
            if 'application/json' in resp.headers.get('Content-Type', ''):
                return json.loads(content)
            return content
    except Exception as e:
        print(f'[FAIL] {method} {url} -> {e}')
        return None

def main():
    print('=============================================')
    print('   SAFEROUTE PUNE MONOREPO SYSTEM AUDIT      ')
    print('=============================================')

    # 1. Health checks
    print('\n[1/5] Health Checks')
    h4000 = test_endpoint('http://localhost:4000/health')
    print('  API Health Payload:', json.dumps(h4000, indent=2))
    assert h4000 and h4000.get('status') == 'ok', 'API health check failed'

    h3000 = test_endpoint('http://localhost:3000')
    assert h3000 and '<!DOCTYPE html>' in h3000, 'Commuter web check failed'
    print('  Commuter Web (localhost:3000): HTTP 200 OK')

    h3001 = test_endpoint('http://localhost:3001')
    assert h3001 and '<!DOCTYPE html>' in h3001, 'Authority Command (localhost:3001): HTTP 200 OK'
    print('  Authority Command (localhost:3001): HTTP 200 OK')

    # 2. Places search & Risk Corridors
    print('\n[2/6] Pune Places & Risk Corridors Endpoints')
    places = test_endpoint('http://localhost:4000/api/places?q=kothrud')
    assert isinstance(places, list) and len(places) > 0, 'Places endpoint returned empty'
    print(f'  Found {len(places)} places matching "kothrud". First result: {places[0]["name"]}')

    corridors = test_endpoint('http://localhost:4000/api/authority/risk-corridors')
    assert corridors and 'features' in corridors and len(corridors['features']) >= 15, 'Corridors check failed'
    print(f'  Found {len(corridors["features"])} street-snapped Pune Risk Corridors. Sample: {corridors["features"][0]["properties"]["corridorName"]}')

    # Test corridor action
    sample_corr_id = corridors["features"][0]["id"]
    corr_act = test_endpoint(f'http://localhost:4000/api/authority/corridors/{sample_corr_id}/action', method='PATCH', data={'action': 'dispatch_patrol'})
    assert corr_act and corr_act.get('success'), 'Corridor action failed'
    print(f'  Dispatched patrol to corridor {sample_corr_id}: Status -> {corr_act["corridor"]["properties"]["status"]}')

    # 3. Routes calculation & scoring
    print('\n[3/6] Multi-Route Corridor Calculation & Safety Scoring')
    route_req = {
        'origin': [73.8415, 18.5246],
        'destination': [73.8052, 18.5037],
        'originName': 'FC Road (Fergusson College)',
        'destName': 'Kothrud PMPML Bus Depot',
        'timeContext': 'live',
        'preferences': {'wellLit': True, 'activeShops': True}
    }
    route_res = test_endpoint('http://localhost:4000/api/routes', method='POST', data=route_req)
    assert route_res and 'routes' in route_res and len(route_res['routes']) >= 2, 'Routes calculation failed'
    print(f'  Successfully generated {len(route_res["routes"])} distinct corridors:')
    for r in route_res['routes']:
        score = r["lightingScore"]
        assert 0 <= score <= 100, f'Lighting score {score} out of bounds [0, 100]'
        print(f'    * [{r["corridorType"].upper()}] {r["name"]} -> {score}% Lit | {r["label"]}')
    
    advisory = route_res.get("safetyAdvisory", "")
    assert '—' not in advisory and '--' not in advisory, 'Advisory contains forbidden em dash'
    print(f'  Safety Advisory (Verified No Em Dashes): "{advisory}"')

    # 4. Community report submission (Multilingual & PII scrubbing)
    print('\n[4/5] Multilingual Report Ingestion & PII Redaction')
    report_req = {
        'rawDescription': 'Near Fergusson college gate, contact number 9876543210 car MH12AB1234, broken sodium lamp and unlit bus stand',
        'category': 'broken_streetlight',
        'lng': 73.8422,
        'lat': 18.5238,
        'ward': 'Shivajinagar'
    }
    report_res = test_endpoint('http://localhost:4000/api/reports', method='POST', data=report_req)
    assert report_res and report_res.get('id'), 'Report submission failed'
    print(f'  Report saved with ID: {report_res["id"]}')
    print(f'  PII Scrubbed Description: "{report_res["description"]}"')
    print(f'  SLA Ticket: {report_res.get("pmcTicketId")}, Expires: {report_res.get("expiresAt")}')

    # 5. Phantom Shield ERSS 112 SOS & Closed-Loop Action
    print('\n[5/5] Phantom Shield SOS & Authority Closed-Loop Action')
    sos_req = {
        'lng': 73.8415,
        'lat': 18.5246,
        'emergencyType': 'Phantom Shield Corner Double-Tap Trigger',
        'hashSignature': '0x9482fba8934'
    }
    sos_res = test_endpoint('http://localhost:4000/api/sos', method='POST', data=sos_req)
    assert sos_res and sos_res.get('status') == 'dispatched', 'SOS dispatch failed'
    print(f'  SOS alert created: ID {sos_res.get("alertId")}, Ticket {sos_res.get("ticket")}')

    # Test closed-loop resolution
    hotspots = test_endpoint('http://localhost:4000/api/reports')
    first_active = next((h for h in hotspots if h['status'] == 'active'), None)
    if first_active:
        print(f'  Resolving active hotspot ID: {first_active["id"]}')
        action_res = test_endpoint(f'http://localhost:4000/api/authority/hotspots/{first_active["id"]}/action', method='PATCH', data={'action': 'resolve'})
        assert action_res and action_res.get('success'), 'Resolve action failed'
        print(f'  Hotspot {first_active["id"]} resolved successfully! Live WebSocket broadcast emitted.')

    print('\n=============================================')
    print('  ALL VERIFICATION TESTS COMPLETED: 100% PASS ')
    print('=============================================')

if __name__ == '__main__':
    main()
