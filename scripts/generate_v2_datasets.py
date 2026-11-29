import json
import os

OUTPUT_DIR = "packages/data"

# 15+ Real Pune Hazardous Road Corridors
risk_corridors = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "id": "corridor-hinjawadi-ph2-3",
            "properties": {
                "id": "corridor-hinjawadi-ph2-3",
                "corridorName": "Hinjawadi Phase 2–3 Outer Connector",
                "riskScore": 94,
                "severity": 5,
                "rootCause": "7 consecutive dead solar masts, unmonitored cab pick-up zones",
                "activeReports": 18,
                "status": "active",
                "ward": "Hinjawadi IT Corridor"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.7179, 18.5969], [73.7121, 18.5932], [73.7045, 18.5885],
                    [73.6962, 18.5832], [73.6882, 18.5766]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-sus-pashan",
            "properties": {
                "id": "corridor-sus-pashan",
                "corridorName": "Sus–Pashan Bypass Foothills",
                "riskScore": 88,
                "severity": 4,
                "rootCause": "Hill slope blind curves, zero overhead luminaires after 21:00",
                "activeReports": 12,
                "status": "active",
                "ward": "Pashan / Sus"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.7482, 18.5476], [73.7592, 18.5452], [73.7712, 18.5438],
                    [73.7845, 18.5428]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-sangamwadi-underpass",
            "properties": {
                "id": "corridor-sangamwadi-underpass",
                "corridorName": "Sangamwadi–Yerawada Riverbed Underpass",
                "riskScore": 92,
                "severity": 5,
                "rootCause": "Deep shadow trap beneath dual-bridge piers, flickering amber lights",
                "activeReports": 15,
                "status": "active",
                "ward": "Sangamwadi / Yerawada"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8741, 18.5365], [73.8802, 18.5415], [73.8845, 18.5458],
                    [73.8872, 18.5489]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-kharadi-canal",
            "properties": {
                "id": "corridor-kharadi-canal",
                "corridorName": "Kharadi Bypass Canal Road",
                "riskScore": 86,
                "severity": 4,
                "rootCause": "5 failed pole lamps along service canal, absent sidewalk continuity",
                "activeReports": 14,
                "status": "active",
                "ward": "Kharadi / Nagar Road"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.9412, 18.5445], [73.9482, 18.5489], [73.9515, 18.5521],
                    [73.9568, 18.5562]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-katraj-kondhwa",
            "properties": {
                "id": "corridor-katraj-kondhwa",
                "corridorName": "Katraj–Kondhwa Bypass Link",
                "riskScore": 96,
                "severity": 5,
                "rootCause": "Heavy freight blind curves, broken high-mast junction lamps",
                "activeReports": 22,
                "status": "active",
                "ward": "Katraj / Kondhwa"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8569, 18.4552], [73.8685, 18.4592], [73.8812, 18.4665],
                    [73.8962, 18.4795]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-sppu-flyover",
            "properties": {
                "id": "corridor-sppu-flyover",
                "corridorName": "Pune University Flyover Blind Underbelly",
                "riskScore": 89,
                "severity": 4,
                "rootCause": "Inactive underside floodlights, pedestrian subway shadow pocket",
                "activeReports": 17,
                "status": "active",
                "ward": "Ganeshkhind / Aundh"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8349, 18.5465], [73.8302, 18.5524], [73.8234, 18.5552],
                    [73.8165, 18.5582]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-paud-gujrat",
            "properties": {
                "id": "corridor-paud-gujrat",
                "corridorName": "Paud Road Gujrat Colony Service Cut",
                "riskScore": 72,
                "severity": 3,
                "rootCause": "Broken chamber covers, dark bus shelter with overgrown tree canopy",
                "activeReports": 8,
                "status": "active",
                "ward": "Kothrud"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8184, 18.5076], [73.8122, 18.5068], [73.8075, 18.5052],
                    [73.8052, 18.5037]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-hadapsar-flyover",
            "properties": {
                "id": "corridor-hadapsar-flyover",
                "corridorName": "Hadapsar Magarpatta Flyover Sub-Structure",
                "riskScore": 85,
                "severity": 4,
                "rootCause": "Zero functional streetlights beneath pillars, noisy heavy traffic mask",
                "activeReports": 16,
                "status": "active",
                "ward": "Hadapsar"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.9245, 18.5122], [73.9318, 18.5082], [73.9351, 18.5028],
                    [73.9402, 18.4985]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-shivajinagar-subway",
            "properties": {
                "id": "corridor-shivajinagar-subway",
                "corridorName": "Shivajinagar North Rail Subway Corridor",
                "riskScore": 78,
                "severity": 3,
                "rootCause": "Recurring unauthorized loitering, flickering LED fixture",
                "activeReports": 11,
                "status": "patrolling",
                "ward": "Shivajinagar"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8505, 18.5295], [73.8532, 18.5322], [73.8562, 18.5345]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-baner-hill-edge",
            "properties": {
                "id": "corridor-baner-hill-edge",
                "corridorName": "Baner Hill Perimeter Foothills Trail",
                "riskScore": 82,
                "severity": 4,
                "rootCause": "Unpaved boundary road with zero lamp poles, no mobile signal",
                "activeReports": 9,
                "status": "active",
                "ward": "Baner"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.7845, 18.5512], [73.7785, 18.5582], [73.7742, 18.5641]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-viman-nagar-backlane",
            "properties": {
                "id": "corridor-viman-nagar-backlane",
                "corridorName": "Viman Nagar Symbiosis Hostel Back-Lane",
                "riskScore": 68,
                "severity": 3,
                "rootCause": "Dim yellow sodium lights, blind turn behind commercial complex",
                "activeReports": 7,
                "status": "active",
                "ward": "Viman Nagar"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.9105, 18.5682], [73.9142, 18.5638], [73.9168, 18.5621]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-swargate-subway",
            "properties": {
                "id": "corridor-swargate-subway",
                "corridorName": "Swargate Jedhe Chowk Flyover Underside",
                "riskScore": 84,
                "severity": 4,
                "rootCause": "Unlit pedestrian crossings amidst heavy bus turning zones",
                "activeReports": 13,
                "status": "active",
                "ward": "Swargate"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8545, 18.5035], [73.8584, 18.5018], [73.8615, 18.4985]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-kothrud-warje-canal",
            "properties": {
                "id": "corridor-kothrud-warje-canal",
                "corridorName": "Kothrud–Warje Mutha Right Canal Trail",
                "riskScore": 87,
                "severity": 4,
                "rootCause": "Narrow unbarricaded canal pathway, dense tree overhangs, no lights",
                "activeReports": 12,
                "status": "active",
                "ward": "Kothrud / Warje"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8052, 18.5037], [73.8012, 18.4945], [73.7994, 18.4841]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-wakad-dange-service",
            "properties": {
                "id": "corridor-wakad-dange-service",
                "corridorName": "Wakad Bridge–Dange Chowk Service Strip",
                "riskScore": 75,
                "severity": 3,
                "rootCause": "Unlit highway feeder lane, illegal debris dumping",
                "activeReports": 8,
                "status": "active",
                "ward": "Wakad / Thergaon"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.7634, 18.5991], [73.7715, 18.6042], [73.7842, 18.6115]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-chandani-chowk-bypass",
            "properties": {
                "id": "corridor-chandani-chowk-bypass",
                "corridorName": "Chandani Chowk NDA Hill Bypass Link",
                "riskScore": 91,
                "severity": 5,
                "rootCause": "Steep unlit curves, blind merge into highway with zero lighting",
                "activeReports": 14,
                "status": "active",
                "ward": "Bavdhan"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.7865, 18.5074], [73.7792, 18.5145], [73.7712, 18.5225]
                ]
            }
        },
        {
            "type": "Feature",
            "id": "corridor-aundh-canal-road",
            "properties": {
                "id": "corridor-aundh-canal-road",
                "corridorName": "Shivajinagar–Aundh Riverside Canal Road",
                "riskScore": 81,
                "severity": 4,
                "rootCause": "Secluded riverbank stretch, dead streetlamp circuit",
                "activeReports": 10,
                "status": "active",
                "ward": "Aundh"
            },
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [73.8291, 18.5412], [73.8214, 18.5492], [73.8115, 18.5574]
                ]
            }
        }
    ]
}

# 28+ Active Pune Hotspot Nodes
expanded_hotspots = [
    {
        "id": "hotspot-uni-underpass",
        "title": "Pune University Flyover Blind Underpass",
        "category": "blind_underpass",
        "severity": "high",
        "description": "Unlit pedestrian subway area underneath Ganeshkhind flyover junction. Inactive overhead luminaires create severe shadow trap between 21:00 and 05:00.",
        "lng": 73.8302, "lat": 18.5524, "ward": "Ganeshkhind / Aundh",
        "corroborationCount": 18, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T22:15:00.000Z", "expiresAt": "2026-12-15T22:15:00.000Z",
        "pmcTicketId": "PMC-2026-7841"
    },
    {
        "id": "hotspot-kharadi-bypass-dark",
        "title": "Kharadi Bypass Secluded Canal Stretch",
        "category": "broken_streetlight",
        "severity": "high",
        "description": "5 consecutive failed pole lamps along the service canal road connecting Mundhwa-Kharadi bridge to EON IT Phase 2. Zero pedestrian footfall after 22:30.",
        "lng": 73.9482, "lat": 18.5489, "ward": "Kharadi / Nagar Road",
        "corroborationCount": 14, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T01:30:00.000Z", "expiresAt": "2026-12-16T01:30:00.000Z",
        "pmcTicketId": "PMC-2026-7892"
    },
    {
        "id": "hotspot-hinjawadi-ph2-backroad",
        "title": "Hinjawadi Phase 2 Wipro Backroad",
        "category": "dark_bus_stop",
        "severity": "critical",
        "description": "Dark PMPML waiting shelter with broken solar mast lamp and dense foliage encroachment. Multiple solo female employees reported feeling unsafe waiting for cabs.",
        "lng": 73.7145, "lat": 18.5982, "ward": "Hinjawadi",
        "corroborationCount": 26, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T03:10:00.000Z", "expiresAt": "2026-12-16T03:10:00.000Z",
        "pmcTicketId": "PMC-2026-7910"
    },
    {
        "id": "hotspot-hinjawadi-maan-turn",
        "title": "Hinjawadi Phase 3 Maan Village Curve",
        "category": "broken_streetlight",
        "severity": "critical",
        "description": "8 unpowered street lamps on high-speed bend leading to Tech Mahindra campus. Extreme low visibility after midnight shift change.",
        "lng": 73.6924, "lat": 18.5798, "ward": "Hinjawadi",
        "corroborationCount": 21, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T23:45:00.000Z", "expiresAt": "2026-12-15T23:45:00.000Z",
        "pmcTicketId": "PMC-2026-7922"
    },
    {
        "id": "hotspot-sus-pass-trail",
        "title": "Sus Valley Foothills Secluded Bend",
        "category": "dark_bus_stop",
        "severity": "high",
        "description": "Unlit gravel shoulder with dark bus shelter. Solitary female commuters reporting loitering individuals near abandoned stall.",
        "lng": 73.7542, "lat": 18.5462, "ward": "Sus",
        "corroborationCount": 16, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T00:20:00.000Z", "expiresAt": "2026-12-16T00:20:00.000Z",
        "pmcTicketId": "PMC-2026-7833"
    },
    {
        "id": "hotspot-sangamwadi-riverbed",
        "title": "Sangamwadi Bridge Pedestrian Pier Underpass",
        "category": "blind_underpass",
        "severity": "critical",
        "description": "Severe lighting blackout underneath bridge spans. Completely unlit 200m walkway linking Sangamwadi chowk to Yerawada Gunjan stop.",
        "lng": 73.8824, "lat": 18.5432, "ward": "Sangamwadi",
        "corroborationCount": 24, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T02:00:00.000Z", "expiresAt": "2026-12-16T02:00:00.000Z",
        "pmcTicketId": "PMC-2026-7935"
    },
    {
        "id": "hotspot-katraj-tunnel-service",
        "title": "Katraj Old Tunnel Service Road Stretch",
        "category": "broken_streetlight",
        "severity": "critical",
        "description": "800m unlit stretch on winding downhill grade. Heavy blind curves with no mobile signal and no functional streetlamps.",
        "lng": 73.8542, "lat": 18.4502, "ward": "Katraj",
        "corroborationCount": 22, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-27T23:30:00.000Z", "expiresAt": "2026-12-14T23:30:00.000Z",
        "pmcTicketId": "PMC-2026-7788"
    },
    {
        "id": "hotspot-katraj-kondhwa-junction",
        "title": "Katraj-Kondhwa Ghat Dark Merge Point",
        "category": "blind_underpass",
        "severity": "high",
        "description": "Dead sodium high-mast fixture at intersection. Freight trucks parking in unlit lanes obstructing sightlines for walking commuters.",
        "lng": 73.8765, "lat": 18.4628, "ward": "Kondhwa",
        "corroborationCount": 15, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T21:40:00.000Z", "expiresAt": "2026-12-15T21:40:00.000Z",
        "pmcTicketId": "PMC-2026-7871"
    },
    {
        "id": "hotspot-hadapsar-flyover-base",
        "title": "Hadapsar Magarpatta Flyover Underbelly",
        "category": "blind_underpass",
        "severity": "high",
        "description": "Zero functional streetlights beneath the dual-carriage flyover pillars. High heavy vehicle noise masking surroundings.",
        "lng": 73.9318, "lat": 18.5082, "ward": "Hadapsar",
        "corroborationCount": 16, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T21:05:00.000Z", "expiresAt": "2026-12-15T21:05:00.000Z",
        "pmcTicketId": "PMC-2026-7856"
    },
    {
        "id": "hotspot-shivaji-subway",
        "title": "Shivajinagar Station North Subway Corridor",
        "category": "harassment_loitering",
        "severity": "medium",
        "description": "Recurring unauthorized loitering near unmonitored ticket exit gate towards Wakdewadi. Flickering LED strip causing intermittent dark periods.",
        "lng": 73.8532, "lat": 18.5322, "ward": "Shivajinagar",
        "corroborationCount": 11, "status": "triaged", "source": "osint_prior",
        "createdAt": "2026-11-27T19:45:00.000Z", "expiresAt": "2026-12-14T19:45:00.000Z",
        "pmcTicketId": "PMC-2026-7721"
    },
    {
        "id": "hotspot-kothrud-paud-footpath",
        "title": "Paud Road Gujrat Colony Uneven Broken Footpath",
        "category": "broken_footpath",
        "severity": "medium",
        "description": "Chamber slab displaced causing trip hazard into road lane. Open construction pit with no reflective barricades.",
        "lng": 73.8122, "lat": 18.5068, "ward": "Kothrud",
        "corroborationCount": 8, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T16:20:00.000Z", "expiresAt": "2026-12-15T16:20:00.000Z",
        "pmcTicketId": "PMC-2026-7815"
    },
    {
        "id": "hotspot-kothrud-warje-canal",
        "title": "Kothrud-Warje Right Bank Canal Pathway",
        "category": "broken_streetlight",
        "severity": "high",
        "description": "Narrow pedestrian walkway along canal with zero illumination. Heavy vegetation overgrowth, isolated after 20:30.",
        "lng": 73.8025, "lat": 18.4982, "ward": "Kothrud",
        "corroborationCount": 14, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T18:15:00.000Z", "expiresAt": "2026-12-15T18:15:00.000Z",
        "pmcTicketId": "PMC-2026-7848"
    },
    {
        "id": "hotspot-baner-hill-foothills",
        "title": "Baner Hill Access Road Dark Corner",
        "category": "dark_bus_stop",
        "severity": "high",
        "description": "Unlit corner near biodiversity park approach. Zero public transit presence after 21:00.",
        "lng": 73.7762, "lat": 18.5612, "ward": "Baner",
        "corroborationCount": 10, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T00:45:00.000Z", "expiresAt": "2026-12-16T00:45:00.000Z",
        "pmcTicketId": "PMC-2026-7880"
    },
    {
        "id": "hotspot-viman-symbiosis-alley",
        "title": "Symbiosis Hostel to CCD Lane Viman Nagar",
        "category": "broken_streetlight",
        "severity": "medium",
        "description": "Flickering sodium lamp near student residential lane intersection. Triage in progress by PMC electrical team.",
        "lng": 73.9128, "lat": 18.5645, "ward": "Viman Nagar",
        "corroborationCount": 9, "status": "triaged", "source": "commuter_verified",
        "createdAt": "2026-11-28T20:00:00.000Z", "expiresAt": "2026-12-15T20:00:00.000Z",
        "pmcTicketId": "PMC-2026-7860"
    },
    {
        "id": "hotspot-viman-airport-perimeter",
        "title": "Viman Nagar Air Force Perimeter Service Lane",
        "category": "broken_streetlight",
        "severity": "high",
        "description": "6 dead street lamps bordering airport boundary wall. Extremely dark and unmonitored pedestrian path.",
        "lng": 73.9185, "lat": 18.5712, "ward": "Viman Nagar",
        "corroborationCount": 13, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T22:30:00.000Z", "expiresAt": "2026-12-15T22:30:00.000Z",
        "pmcTicketId": "PMC-2026-7889"
    },
    {
        "id": "hotspot-swargate-jedhe-subway",
        "title": "Swargate Jedhe Chowk Flyover Dark Cut",
        "category": "blind_underpass",
        "severity": "high",
        "description": "Unlit gap between bus terminal exit and metro feeder path. Commuters report tripping over broken pavement.",
        "lng": 73.8562, "lat": 18.5022, "ward": "Swargate",
        "corroborationCount": 17, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T01:15:00.000Z", "expiresAt": "2026-12-16T01:15:00.000Z",
        "pmcTicketId": "PMC-2026-7901"
    },
    {
        "id": "hotspot-swargate-market-lane",
        "title": "Swargate Laxmi Road Cross Connector",
        "category": "harassment_loitering",
        "severity": "medium",
        "description": "Secluded narrow lane connecting parking depot. Reported loitering and absent illumination after 21:30.",
        "lng": 73.8595, "lat": 18.5055, "ward": "Swargate",
        "corroborationCount": 8, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T19:50:00.000Z", "expiresAt": "2026-12-15T19:50:00.000Z",
        "pmcTicketId": "PMC-2026-7829"
    },
    {
        "id": "hotspot-wakad-bridge-underbelly",
        "title": "Wakad Hinjawadi Flyover Underpass Loop",
        "category": "blind_underpass",
        "severity": "critical",
        "description": "High-mast lights completely non-functional. Dark pedestrian crossing under expressway ramp where solo commuters change transport.",
        "lng": 73.7652, "lat": 18.5985, "ward": "Wakad",
        "corroborationCount": 23, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T02:40:00.000Z", "expiresAt": "2026-12-16T02:40:00.000Z",
        "pmcTicketId": "PMC-2026-7928"
    },
    {
        "id": "hotspot-dange-chowk-feeder",
        "title": "Dange Chowk Thergaon Canal Bank Path",
        "category": "broken_footpath",
        "severity": "medium",
        "description": "Broken sidewalk slabs, open storm drain with no warning markers, unlit at night.",
        "lng": 73.7812, "lat": 18.6085, "ward": "Thergaon",
        "corroborationCount": 7, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T17:30:00.000Z", "expiresAt": "2026-12-15T17:30:00.000Z",
        "pmcTicketId": "PMC-2026-7819"
    },
    {
        "id": "hotspot-chandani-chowk-tunnel",
        "title": "Chandani Chowk NDA Road Service Bypass",
        "category": "broken_streetlight",
        "severity": "critical",
        "description": "Under-construction flyover ramps left without lighting. Debris on unpaved footpath creating hazard for commuters.",
        "lng": 73.7825, "lat": 18.5105, "ward": "Bavdhan",
        "corroborationCount": 19, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T22:00:00.000Z", "expiresAt": "2026-12-15T22:00:00.000Z",
        "pmcTicketId": "PMC-2026-7878"
    },
    {
        "id": "hotspot-aundh-canal-trail",
        "title": "Aundh Parihar Chowk to University Canal Trail",
        "category": "harassment_loitering",
        "severity": "high",
        "description": "Dense riverside trees with dead streetlight wiring. Commuters report groups loitering near secluded bridge footing.",
        "lng": 73.8165, "lat": 18.5528, "ward": "Aundh",
        "corroborationCount": 14, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T01:00:00.000Z", "expiresAt": "2026-12-16T01:00:00.000Z",
        "pmcTicketId": "PMC-2026-7898"
    },
    {
        "id": "hotspot-fc-goodluck-subway",
        "title": "FC Road to Deccan Gymkhana Back-Alley",
        "category": "broken_footpath",
        "severity": "low",
        "description": "Uneven paving stones near bus stop shelter. Tripped commuter reported earlier; well illuminated by adjacent cafes.",
        "lng": 73.8432, "lat": 18.5188, "ward": "Deccan",
        "corroborationCount": 4, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T08:30:00.000Z", "expiresAt": "2026-12-16T08:30:00.000Z",
        "pmcTicketId": "PMC-2026-7940"
    },
    {
        "id": "hotspot-jm-balgandharva-lane",
        "title": "JM Road Balgandharva Riverside Footpath",
        "category": "broken_streetlight",
        "severity": "medium",
        "description": "Three ornamental post lamps out of order along riverfront promenade.",
        "lng": 73.8495, "lat": 18.5242, "ward": "Shivajinagar",
        "corroborationCount": 6, "status": "triaged", "source": "commuter_verified",
        "createdAt": "2026-11-28T19:10:00.000Z", "expiresAt": "2026-12-15T19:10:00.000Z",
        "pmcTicketId": "PMC-2026-7822"
    },
    {
        "id": "hotspot-camp-east-street-lane",
        "title": "Camp East Street Secluded Parking Stretch",
        "category": "harassment_loitering",
        "severity": "medium",
        "description": "Dark stretch behind government dispensary. Solitary parking with inactive sodium lights.",
        "lng": 73.8825, "lat": 18.5145, "ward": "Camp",
        "corroborationCount": 9, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T21:15:00.000Z", "expiresAt": "2026-12-15T21:15:00.000Z",
        "pmcTicketId": "PMC-2026-7865"
    },
    {
        "id": "hotspot-kondhwa-salunke-vihar",
        "title": "Salunke Vihar Road Secluded Curve",
        "category": "broken_streetlight",
        "severity": "medium",
        "description": "Intermittent streetlight blackouts near defense colony boundary.",
        "lng": 73.8985, "lat": 18.4842, "ward": "Kondhwa",
        "corroborationCount": 7, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T20:40:00.000Z", "expiresAt": "2026-12-15T20:40:00.000Z",
        "pmcTicketId": "PMC-2026-7852"
    },
    {
        "id": "hotspot-ruby-hall-station-cut",
        "title": "Ruby Hall to Pune Station Rail Cut",
        "category": "blind_underpass",
        "severity": "high",
        "description": "Narrow pedestrian subway with damaged LED casing. Dense late-night train passenger movement.",
        "lng": 73.8748, "lat": 18.5305, "ward": "Station",
        "corroborationCount": 15, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-29T01:50:00.000Z", "expiresAt": "2026-12-16T01:50:00.000Z",
        "pmcTicketId": "PMC-2026-7915"
    },
    {
        "id": "hotspot-kharadi-eon-ph2-backgate",
        "title": "Kharadi EON Phase 2 East Perimeter Gate",
        "category": "dark_bus_stop",
        "severity": "high",
        "description": "Unlit auto stand and bus waiting shelter outside tech park perimeter. Female IT professionals report zero lighting after 22:00.",
        "lng": 73.9582, "lat": 18.5575, "ward": "Kharadi",
        "corroborationCount": 19, "status": "active", "source": "commuter_verified",
        "createdAt": "2026-11-28T23:10:00.000Z", "expiresAt": "2026-12-15T23:10:00.000Z",
        "pmcTicketId": "PMC-2026-7885"
    },
    {
        "id": "hotspot-magarpatta-tower4-alley",
        "title": "Magarpatta South Gate Service Road",
        "category": "broken_footpath",
        "severity": "low",
        "description": "Dislodged paving blocks near boundary wall pedestrian gate.",
        "lng": 73.9265, "lat": 18.5095, "ward": "Hadapsar",
        "corroborationCount": 5, "status": "resolved", "source": "commuter_verified",
        "createdAt": "2026-11-27T16:00:00.000Z", "expiresAt": "2026-12-14T16:00:00.000Z",
        "pmcTicketId": "PMC-2026-7710"
    }
]

# Write files
with open(os.path.join(OUTPUT_DIR, "pune-risk-corridors.json"), "w", encoding="utf-8") as f:
    json.dump(risk_corridors, f, indent=2, ensure_ascii=False)

with open(os.path.join(OUTPUT_DIR, "pune-hotspots.json"), "w", encoding="utf-8") as f:
    json.dump(expanded_hotspots, f, indent=2, ensure_ascii=False)

print(f"Successfully generated {len(risk_corridors['features'])} Pune risk corridors and {len(expanded_hotspots)} hotspots!")
